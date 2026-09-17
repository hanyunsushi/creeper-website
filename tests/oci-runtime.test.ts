import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const responseCookies = (response: Response) =>
  (response.headers as Headers & { getSetCookie(): string[] }).getSetCookie();

const waitForServer = (child: ChildProcess) => new Promise<string>((resolve, reject) => {
  let output = "";
  const timeout = setTimeout(() => reject(new Error(`OCI startup timed out: ${output}`)), 15000);
  child.once("exit", (code) => { clearTimeout(timeout); reject(new Error(`OCI exited: ${code}: ${output}`)); });
  child.stdout?.on("data", (chunk) => {
    output += String(chunk);
    const match = output.match(/listening on 127\.0\.0\.1:(\d+)/);
    if (match) { clearTimeout(timeout); resolve(`http://127.0.0.1:${match[1]}`); }
  });
  child.stderr?.on("data", (chunk) => { output += String(chunk); });
});

test("OCI HTTP runtime preserves pages, content, media, and authentication boundaries", async (context) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "website-oci-test-"));
  const staticRoot = path.join(directory, "static");
  const contentPath = path.join(directory, "content.json");
  await mkdir(path.join(staticRoot, "team"), { recursive: true });
  const document = {
    version: 1, updatedAt: new Date().toISOString(), updatedBy: null,
    pages: { home: { "hero-primary": "safe <copy> & text" }, team: { "team-title": "team override" } },
  };
  await writeFile(contentPath, JSON.stringify(document));
  await writeFile(path.join(staticRoot, "index.html"), '<!doctype html><html><body><div data-od-id="hero-primary"><div>old</div>tail</div><p id="sibling">keep</p><div data-od-id="hero-primary">duplicate</div></body></html>');
  await writeFile(path.join(staticRoot, "team", "index.html"), '<!doctype html><html><body><h1 data-od-id="team-title">old team</h1></body></html>');
  await writeFile(path.join(staticRoot, "video.mp4"), "0123456789");
  await writeFile(path.join(staticRoot, "site.js"), "void 0");
  const child = spawn(process.execPath, ["--import", "tsx", "oci/server.ts"], {
    cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: "0", HOSTNAME: "127.0.0.1", WEBSITE_STATIC_ROOT: staticRoot, WEBSITE_CONTENT_PATH: contentPath, AUTH_COOKIE_SECURE: "true" },
  });
  try {
    const origin = await waitForServer(child);
    await context.test("nested and repeated content targets and slash aliases", async () => {
      const response = await fetch(origin);
      const html = await response.text();
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("x-kreeper-runtime"), "oci-node");
      assert.equal((html.match(/safe &lt;copy&gt; &amp; text/g) ?? []).length, 2);
      assert.match(html, /id="sibling">keep/);
      assert.doesNotMatch(html, /old|tail|duplicate/);
      for (const route of ["/team", "/team/", "/team/index.html"]) {
        assert.match(await (await fetch(origin + route)).text(), /team override/);
      }
    });
    await context.test("bounded, suffix, open-ended, and invalid ranges", async () => {
      for (const [range, expected, contentRange] of [
        ["bytes=0-3", "0123", "bytes 0-3/10"],
        ["bytes=-4", "6789", "bytes 6-9/10"],
        ["bytes=7-", "789", "bytes 7-9/10"],
        ["bytes=-100", "0123456789", "bytes 0-9/10"],
      ]) {
        const response = await fetch(`${origin}/video.mp4`, { headers: { range } });
        assert.equal(response.status, 206, range);
        assert.equal(response.headers.get("content-range"), contentRange);
        assert.equal(await response.text(), expected);
      }
      for (const range of ["bytes=-", "bytes=-0", "bytes=11-12", "bytes=8-2"]) {
        assert.equal((await fetch(`${origin}/video.mp4`, { headers: { range } })).status, 416, range);
      }
      const response = await fetch(`${origin}/video.mp4`, { method: "HEAD", headers: { range: "bytes=-4" } });
      assert.equal(response.headers.get("content-length"), "4");
      assert.equal(await response.text(), "");
      assert.doesNotMatch((await fetch(`${origin}/site.js`)).headers.get("cache-control") ?? "", /immutable/);
    });
    await context.test("anonymous admin protection and independent secure logout cookies", async () => {
      assert.equal((await fetch(`${origin}/api/auth/me`)).status, 401);
      assert.equal((await fetch(`${origin}/api/admin/content/home`)).status, 401);
      const redirect = await fetch(`${origin}/admin/`, { redirect: "manual" });
      assert.equal(redirect.status, 307);
      assert.match(redirect.headers.get("location") ?? "", /^\/login/);
      assert.ok(responseCookies(redirect).length >= 3);
      const logout = await fetch(`${origin}/api/auth/logout`, {
        method: "POST", headers: { "content-type": "application/json", origin }, body: "{}",
      });
      assert.equal(logout.status, 200);
      for (const cookie of responseCookies(logout)) { assert.match(cookie, /HttpOnly/i); assert.match(cookie, /Secure/i); }
      const rejected = await fetch(`${origin}/api/auth/logout`, {
        method: "POST", headers: { "content-type": "application/json", origin: "https://untrusted.invalid" }, body: "{}",
      });
      assert.equal(rejected.status, 403);
      assert.deepEqual(JSON.parse(await readFile(contentPath, "utf8")), document);
    });
  } finally {
    if (child.exitCode === null) { const closed = once(child, "exit"); child.kill("SIGTERM"); await closed; }
    await rm(directory, { recursive: true, force: true });
  }
});
