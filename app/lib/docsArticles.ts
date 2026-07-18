export const docsArticles = {
  handbook: { href: "/docs", label: "共创手册" },
  "personal-ip": { href: "/docs/personal-ip", label: "个人 IP 行业研究 (2026)" },
  "medical-content": { href: "/docs/medical-content", label: "医疗与医美内容研究 (2026)" },
  "silver-economy": { href: "/docs/silver-economy", label: "银发经济品牌研究 (2026)" },
  "xiaohongshu-micro-creators": {
    href: "/docs/xiaohongshu-micro-creators",
    label: "小红书小体量博主经营研究 (2026)",
  },
} as const;

export type DocsArticleSlug = keyof typeof docsArticles;

export const isDocsArticleSlug = (value: string): value is DocsArticleSlug =>
  value in docsArticles;
