import OpenDesignStaticPage from "../components/OpenDesignStaticPage";

export default async function DocsPage() {
  return OpenDesignStaticPage({ page: "docs", docsArticle: "handbook" });
}
