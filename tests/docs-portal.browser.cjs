const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function verifyPortal() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const [width, height] of [[1440, 900], [390, 844], [360, 800]]) {
      let authenticated = true;
      const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 960, hasTouch: width < 960 });
      await context.route("**/api/auth/me", (route) => route.fulfill({
        status: authenticated ? 200 : 401,
        json: authenticated ? { user: { id: 987654321, username: "PortalTest", email: "portal-test@example.invalid", role: "admin" } } : { error: "Not authenticated" },
      }));
      await context.route("**/api/auth/logout", (route) => {
        authenticated = false;
        return route.fulfill({ json: { ok: true } });
      });
      await context.route("https://ai.kreeper.cc/**", (route) => route.fulfill({
        contentType: "text/html", body: "<!doctype html><h1>Isolated iframe test</h1>",
      }));
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      let expectedButton;
      for (const route of ["/", "/docs/", "/docs/personal-ip/", "/login/"]) {
        await page.goto(`http://localhost:3100${route}`, { waitUntil: "domcontentloaded" });
        await page.waitForSelector('[data-testid="auth-session-actions"]');
        await page.waitForSelector(".has-staggered-menu .sm-toggle");
        assert.equal(await page.locator(".sm-toggle").count(), 1);
        const button = await page.locator(".sm-toggle").evaluate((element) => {
          const style = getComputedStyle(element);
          return { width: element.offsetWidth, height: element.offsetHeight, radius: style.borderRadius, font: style.fontSize };
        });
        expectedButton ??= button;
        assert.deepEqual(button, expectedButton);
        await page.locator(".sm-toggle").click();
        await page.waitForFunction(() => document.querySelector(".sm-toggle")?.getAttribute("aria-expanded") === "true");
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelector(".sm-toggle")?.getAttribute("aria-expanded") === "false");
      }
      const openRail = async () => {
        if (width <= 960) await page.locator("[data-docs-article-rail-toggle]").click();
      };
      await page.goto("http://localhost:3100/docs/personal-ip/", { waitUntil: "domcontentloaded" });
      await page.waitForSelector('[data-testid="auth-session-actions"]');
      await page.waitForFunction(() => document.querySelector("[data-docs-control-panel-frame]")?.hasAttribute("src"));
      assert.equal(await page.locator('[data-testid="auth-account-menu"]').textContent(), "编辑网站文案退出登录");
      await openRail();
      const frame = await page.locator("[data-docs-control-panel-frame]").elementHandle();
      await page.locator("[data-docs-control-panel-link]").click();
      await page.waitForFunction(() => document.querySelector("[data-docs-control-panel-view]")?.getBoundingClientRect().height > 100);
      assert.equal(await page.locator('.docs-main > [data-docs-article="personal-ip"]').isVisible(), false);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator('.docs-main > [data-docs-article="personal-ip"]').isVisible(), true);
      await openRail();
      await page.locator('[data-docs-article-route="medical-content"]').click();
      assert.match(page.url(), /medical-content/);
      await openRail();
      await page.locator("[data-docs-control-panel-link]").click();
      assert.equal(await frame.evaluate((element) => element === document.querySelector("[data-docs-control-panel-frame]")), true);
      await page.goBack({ waitUntil: "domcontentloaded" });
      assert.match(page.url(), /personal-ip/);
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector('[data-testid="auth-session-actions"]');
      await page.waitForFunction(() => document.querySelector("[data-docs-control-panel]")?.hidden === false);
      await page.evaluate(() => document.querySelector('[data-testid="auth-logout"]').click());
      await page.waitForURL("http://localhost:3100/");
      await page.goto("http://localhost:3100/docs/personal-ip/", { waitUntil: "domcontentloaded" });
      await page.waitForSelector("[data-docs-runtime-ready]");
      const anonymous = await page.evaluate(() => ({
        hidden: document.querySelector("[data-docs-control-panel]")?.hidden,
        overflow: document.documentElement.scrollWidth > innerWidth,
      }));
      assert.equal(anonymous.hidden, true);
      assert.equal(await page.locator('[data-docs-control-panel-frame][src]').count(), 0);
      assert.equal(anonymous.overflow, false);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ viewport: [width, height], articleNavigation: true, frameRetained: true, reload: true, logout: anonymous, errors }));
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

verifyPortal().catch((error) => { console.error(error); process.exitCode = 1; });
