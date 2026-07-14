import { notFound, redirect } from "next/navigation";
import OpenDesignStaticPage from "../../components/OpenDesignStaticPage";
import { docsArticles, isDocsArticleSlug } from "../../lib/docsArticles";

export const generateStaticParams = () =>
  Object.keys(docsArticles)
    .filter((article) => article !== "handbook")
    .map((article) => ({ article }));

const legacyDocsRedirects: Record<string, string> = {
  overview: "/docs#overview",
  workflow: "/docs#diagnosis",
  assets: "/docs#delivery",
  operations: "/docs#launch",
};

export default async function DocsArticlePage({
  params,
}: {
  params: Promise<{ article: string }>;
}) {
  const { article } = await params;

  const legacyTarget = legacyDocsRedirects[article];
  if (legacyTarget) redirect(legacyTarget);

  if (!isDocsArticleSlug(article) || article === "handbook") notFound();

  return OpenDesignStaticPage({ page: "docs", docsArticle: article });
}
