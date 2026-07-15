import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const teamPage = readFileSync("app/team/page.tsx", "utf8");
const teamHtml = readFileSync("public/opendesign-landing/team.html", "utf8");
const pageParser = readFileSync("app/lib/openDesignPage.ts", "utf8");
const staticRuntime = readFileSync("app/components/OpenDesignStaticPageRuntime.tsx", "utf8");
const contactHtml = readFileSync("public/opendesign-landing/contact.html", "utf8");

test("team is a real Open Design route reached from contact", () => {
  assert.match(teamPage, /OpenDesignStaticPage\(\{ page: "team" \}\)/);
  assert.doesNotMatch(teamPage, /redirect\(/);
  assert.match(pageParser, /team:\s*"team\.html"/);
  assert.match(pageParser, /"team\.html":\s*"\/team"/);
  assert.match(staticRuntime, /new Set\(\["pricing", "contact", "docs", "team"\]\)/);
  assert.match(contactHtml, /href="\/team"[^>]*>更多沟通方式<\/a>/);
});

test("team page presents truthful role-based staff profiles without invented identities", () => {
  assert.match(teamHtml, /<title>Kreeper &amp; Co \| 团队<\/title>/);
  assert.match(teamHtml, /data-od-id="topbar"/);
  assert.match(teamHtml, /data-od-id="footer"/);
  assert.match(teamHtml, /data-od-id="team-hero"/);
  assert.match(teamHtml, /data-od-id="team-members"/);
  assert.match(teamHtml, /影像与现场/);
  assert.match(teamHtml, /品牌与 IP/);
  assert.match(teamHtml, /内容与运营/);
  assert.match(teamHtml, /href="\.\/contact\.html"/);
  assert.match(teamHtml, /images\/generated\/office-cocreation\.jpg/);
  assert.doesNotMatch(teamHtml, /John Doe|Jane Doe|Lorem ipsum|虚构|占位/);
});

test("team layout keeps two role columns on portrait screens and avoids overflow", () => {
  assert.match(teamHtml, /\.team-member-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /@media \(max-width:\s*900px\)[\s\S]*\.team-member-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /@media \(max-width:\s*560px\)[\s\S]*\.team-member-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(teamHtml, /\.team-member\s*\{[^}]*min-width:\s*0/s);
  assert.match(teamHtml, /overflow-wrap:\s*anywhere/);
});
