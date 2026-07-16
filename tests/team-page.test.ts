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

test("team page presents a Claude Corps-inspired editorial flow without invented identities", () => {
  assert.match(teamHtml, /<title>Kreeper &amp; Co \| 团队<\/title>/);
  assert.match(teamHtml, /data-od-id="topbar"/);
  assert.match(teamHtml, /data-od-id="footer"/);
  assert.match(teamHtml, /data-od-id="team-hero"/);
  assert.match(teamHtml, /data-od-id="team-flow-intro"/);
  assert.match(teamHtml, /data-od-id="team-flows"/);
  assert.match(teamHtml, /data-od-id="team-impact"/);
  assert.match(teamHtml, /Where the work goes/);
  assert.match(teamHtml, /让工作回到/);
  assert.match(teamHtml, /影像与现场/);
  assert.match(teamHtml, /品牌与 IP/);
  assert.match(teamHtml, /内容与运营/);
  assert.match(teamHtml, /href="\.\/contact\.html"/);
  assert.match(teamHtml, /images\/generated\/office-cocreation\.jpg/);
  assert.doesNotMatch(teamHtml, /John Doe|Jane Doe|Lorem ipsum|虚构|占位/);
});

test("team flow becomes a stable single-column editorial sequence on portrait screens", () => {
  assert.match(teamHtml, /\.team-corp-hero\s*\{[^}]*grid-template-columns:\s*minmax\(0, \.88fr\) minmax\(360px, 1\.12fr\)/s);
  assert.match(teamHtml, /\.team-flow-row\s*\{[^}]*grid-template-columns:\s*56px minmax\(220px, \.9fr\) minmax\(300px, 1\.1fr\)/s);
  assert.match(teamHtml, /@media \(max-width:\s*900px\)[\s\S]*\.team-corp-hero\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(teamHtml, /@media \(max-width:\s*900px\)[\s\S]*\.team-flow-row\s*\{[^}]*grid-template-columns:\s*42px minmax\(0, 1fr\)/s);
  assert.match(teamHtml, /\.team-flow-row figure\s*\{[^}]*margin:\s*0;[^}]*min-width:\s*0/s);
});
