import type { Metadata } from "next";
import Script from "next/script";

import OpenDesignAuthRuntime from "../components/OpenDesignAuthRuntime";
import { getInitialTopbarUser } from "../lib/auth/topbar-session";
import { addTopbarPageTitle, getCanonicalTopbar } from "../lib/openDesignPage";
import AdminContentEditor from "./AdminContentEditor";
import "./admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "网站后台 - Kreeper & Co",
  description: "Kreeper & Co 网站文案管理后台",
};

export default async function AdminPage() {
  const initialUser = await getInitialTopbarUser();
  const topbar = addTopbarPageTitle(await getCanonicalTopbar(initialUser), "后台", "admin-topbar-title");

  return (
    <>
      <link rel="stylesheet" href="/opendesign-landing/css/site.css?v=20260716-2" />
      <div dangerouslySetInnerHTML={{ __html: topbar }} />
      <OpenDesignAuthRuntime page="admin" initialUser={initialUser} />
      <div className="admin-root">
        <AdminContentEditor />
      </div>
      <Script src="/opendesign-landing/js/lottie.min.js" strategy="beforeInteractive" />
      <Script src="/opendesign-landing/js/site.js?v=20260716-3" strategy="afterInteractive" />
    </>
  );
}
