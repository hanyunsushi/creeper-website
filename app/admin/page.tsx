import type { Metadata } from "next";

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
      <header className="topbar admin-topbar" data-system-header="claude-anthropic">
        <div className="page-wrapper topbar-inner">
          <a className="brand" href="/" data-testid="admin-brand-home">Creeper &amp; Co</a>
          <nav className="nav" aria-label="主导航">
            <a className="nav-item" href="/#services" data-testid="admin-nav-services">服务</a>
            <a className="nav-item" href="/#method" data-testid="admin-nav-method">共创机制</a>
            <a className="nav-item" href="/pricing" data-testid="admin-nav-pricing">方案价格</a>
            <a className="nav-item" href="/docs" data-testid="admin-nav-docs">文档</a>
            <a className="nav-item" href="/contact" data-testid="admin-nav-contact">联系</a>
          </nav>
          <a className="admin-site-return" href="/" data-testid="admin-return-site">返回网站</a>
        </div>
      </header>
      <AdminContentEditor />
    </div>
  );
}
