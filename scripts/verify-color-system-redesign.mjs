import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(path.join(root, file), "utf8");

const checks = [
  {
    name: "homepage does not import LogoBar",
    pass: () => !/import\s+LogoBar\b/.test(read("app/page.tsx")),
  },
  {
    name: "homepage does not render LogoBar",
    pass: () => !/<LogoBar\s*\/>/.test(read("app/page.tsx")),
  },
  {
    name: "Dify external menu link has been removed",
    pass: () => !read("app/components/FullScreenMenu.tsx").includes("172.31.192.1/signin"),
  },
  {
    name: "Full screen menu links to docs",
    pass: () => read("app/components/FullScreenMenu.tsx").includes('href: "/docs"'),
  },
  {
    name: "docs page exists",
    pass: () => existsSync(path.join(root, "app/docs/page.tsx")),
  },
  {
    name: "docs page includes the color guide as first document",
    pass: () => {
      if (!existsSync(path.join(root, "app/docs/page.tsx"))) return false;
      const docs = read("app/docs/page.tsx");
      return docs.includes("Color System") && docs.includes("#002FA7") && docs.includes("Klein Blue");
    },
  },
  {
    name: "global CSS uses the approved warm paper token",
    pass: () => read("app/globals.css").includes("--paper: #f3efe5"),
  },
  {
    name: "global CSS uses the approved ink token",
    pass: () => read("app/globals.css").includes("--ink: #171512"),
  },
  {
    name: "global CSS uses the approved IKB token",
    pass: () => read("app/globals.css").includes("--ikb: #002fa7"),
  },
  {
    name: "global CSS defines guide font stacks",
    pass: () => {
      const css = read("app/globals.css");
      return css.includes("--font-sans-guide") && css.includes("--font-serif-guide") && css.includes("--font-mono-guide");
    },
  },
];

const failures = checks.filter((check) => !check.pass());

if (failures.length > 0) {
  console.error("Color system redesign verification failed:");
  for (const failure of failures) {
    console.error(`- ${failure.name}`);
  }
  process.exit(1);
}

console.log(`Color system redesign verification passed (${checks.length}/${checks.length}).`);
