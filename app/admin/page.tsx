import type { Metadata } from "next";
import Script from "next/script";

import OpenDesignAuthRuntime from "../components/OpenDesignAuthRuntime";
import { CANONICAL_TOPBAR } from "../lib/openDesignPage";
import AdminContentEditor from "./AdminContentEditor";
import "./admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "网站后台 - Creeper & Co",
  description: "Creeper & Co 网站文案管理后台",
};

export default function AdminPage() {
  return (
    <div className="admin-root">
      <link rel="stylesheet" href="/opendesign-landing/css/site.css" />
      <div className="admin-topbar-host" dangerouslySetInnerHTML={{ __html: CANONICAL_TOPBAR }} />
      <OpenDesignAuthRuntime page="admin" />
      <AdminContentEditor />
      <Script src="/opendesign-landing/js/site.js" strategy="afterInteractive" />
    </div>
  );
}
