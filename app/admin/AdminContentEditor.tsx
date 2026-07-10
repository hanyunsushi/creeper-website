"use client";

import { ExternalLink, LogOut, RotateCcw, Save } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

type Scope = "global" | "home" | "login" | "register" | "contact" | "pricing" | "pricing-v1" | "docs";

type User = {
  id: number;
  username: string;
  email: string;
  role: "admin" | "user";
};

type ContentField = {
  id: string;
  label: string;
  type: "single" | "multi";
  maxLength: number;
  defaultValue: string;
  overrideValue: string | null;
  value: string;
};

type ScopeResponse = {
  scope: Scope;
  fields: ContentField[];
  updatedAt: string;
  updatedBy: { id: number; username: string } | null;
};

const pages: Array<{ id: Scope; label: string; preview: string; group: string }> = [
  { id: "global", label: "全局导航与页脚", preview: "/", group: "全局" },
  { id: "home", label: "首页", preview: "/", group: "页面" },
  { id: "login", label: "登录", preview: "/login", group: "账户" },
  { id: "register", label: "注册", preview: "/register", group: "账户" },
  { id: "contact", label: "联系", preview: "/contact", group: "页面" },
  { id: "pricing", label: "方案价格", preview: "/pricing", group: "页面" },
  { id: "pricing-v1", label: "旧价格页", preview: "/pricing-v1", group: "页面" },
  { id: "docs", label: "文档", preview: "/docs", group: "页面" },
];

const groups = ["全局", "页面", "账户"];

const fetchJson = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    const error = new Error(data.error || "请求失败") as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return data;
};

export default function AdminContentEditor() {
  const [user, setUser] = useState<User | null>(null);
  const [sub2PublicUrl, setSub2PublicUrl] = useState("http://127.0.0.1:8080");
  const [scope, setScope] = useState<Scope>("global");
  const [content, setContent] = useState<ScopeResponse | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [resets, setResets] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<"loading" | "ready" | "saving" | "forbidden" | "error">("loading");
  const [message, setMessage] = useState("正在核验 Sub2 管理员身份…");

  const loadScope = useCallback(async (nextScope: Scope) => {
    setStatus("loading");
    setMessage("正在读取页面文案…");
    try {
      const result = await fetchJson<ScopeResponse>(`/api/admin/content/${nextScope}`);
      setContent(result);
      setDraft(Object.fromEntries(result.fields.map((field) => [field.id, field.value])));
      setResets(new Set());
      setStatus("ready");
      setMessage("");
    } catch (error) {
      const statusCode = (error as Error & { status?: number }).status;
      if (statusCode === 401) {
        window.location.assign("/login?next=/admin");
        return;
      }
      if (statusCode === 403) {
        setStatus("forbidden");
        setMessage("当前 Sub2 账号不是管理员，无法进入本站后台。");
        return;
      }
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "文案读取失败。");
    }
  }, []);

  useEffect(() => {
    void Promise.all([
      fetchJson<{ user: User }>("/api/auth/me"),
      fetchJson<{ sub2_public_url: string }>("/api/auth/settings"),
    ])
      .then(([session, settings]) => {
        if (session.user.role !== "admin") {
          setStatus("forbidden");
          setMessage("当前 Sub2 账号不是管理员，无法进入本站后台。");
          return;
        }
        setUser(session.user);
        setSub2PublicUrl(settings.sub2_public_url);
        void loadScope(scope);
      })
      .catch((error: Error & { status?: number }) => {
        if (error.status === 401) {
          window.location.assign("/login?next=/admin");
          return;
        }
        setStatus(error.status === 403 ? "forbidden" : "error");
        setMessage(error.message || "管理员身份核验失败。");
      });
  }, [loadScope, scope]);

  const changes = useMemo(() => {
    if (!content) return {} as Record<string, string | null>;
    const result: Record<string, string | null> = {};
    for (const field of content.fields) {
      if (resets.has(field.id)) result[field.id] = null;
      else if (draft[field.id] !== field.value) result[field.id] = draft[field.id] ?? "";
    }
    return result;
  }, [content, draft, resets]);

  const dirty = Object.keys(changes).length > 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const changeScope = (nextScope: Scope) => {
    if (nextScope === scope) return;
    if (dirty && !window.confirm("当前页面有未保存修改，确定离开吗？")) return;
    setScope(nextScope);
  };

  const save = async () => {
    if (!content || !dirty) return;
    setStatus("saving");
    setMessage("正在保存…");
    try {
      const result = await fetchJson<ScopeResponse>(`/api/admin/content/${scope}`, {
        method: "PUT",
        body: JSON.stringify({ overrides: changes }),
      });
      setContent(result);
      setDraft(Object.fromEntries(result.fields.map((field) => [field.id, field.value])));
      setResets(new Set());
      setStatus("ready");
      setMessage("已保存，公开页面刷新后立即生效。");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "保存失败。");
    }
  };

  const resetField = (field: ContentField) => {
    setDraft((current) => ({ ...current, [field.id]: field.defaultValue }));
    setResets((current) => new Set(current).add(field.id));
  };

  const logout = async () => {
    await fetchJson("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => undefined);
    window.location.assign("/");
  };

  const currentPage = pages.find((page) => page.id === scope) ?? pages[0];

  if (status === "forbidden") {
    return (
      <main className="admin-gate">
        <p className="admin-kicker">Access</p>
        <h1>需要 Sub2 管理员身份</h1>
        <p>{message}</p>
        <div className="admin-actions">
          <a className="admin-button admin-button--primary" href={`${sub2PublicUrl}/login`} data-testid="admin-sub2-login">前往 Sub2 登录</a>
          <a className="admin-button admin-button--secondary" href="/" data-testid="admin-gate-return">返回网站</a>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-rail" aria-label="页面文案导航">
        <div className="admin-rail__identity">
          <span className="admin-kicker">Website editor</span>
          <strong>页面文案</strong>
        </div>
        <label className="admin-mobile-select">
          <span>选择页面</span>
          <select
            value={scope}
            onChange={(event) => changeScope(event.target.value as Scope)}
            data-testid="admin-page-select"
          >
            {pages.map((page) => <option key={page.id} value={page.id}>{page.label}</option>)}
          </select>
        </label>
        <nav className="admin-rail__groups">
          {groups.map((group) => (
            <section key={group}>
              <p>{group}</p>
              {pages.filter((page) => page.group === group).map((page) => (
                <button
                  key={page.id}
                  type="button"
                  className={scope === page.id ? "is-active" : ""}
                  aria-current={scope === page.id ? "page" : undefined}
                  onClick={() => changeScope(page.id)}
                  data-testid={`admin-nav-${page.id}`}
                >
                  {page.label}
                </button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      <section className="admin-workspace">
        <header className="admin-toolbar">
          <div className="admin-toolbar__identity">
            <span>{user?.username || user?.email || "Sub2 管理员"}</span>
            <span className="admin-role">admin</span>
          </div>
          <div className="admin-toolbar__tools">
            <a href={`${sub2PublicUrl}/admin/dashboard`} target="_blank" rel="noreferrer" data-testid="admin-sub2-dashboard">
              Sub2 后台 <ExternalLink size={15} aria-hidden="true" />
            </a>
            <button type="button" onClick={logout} data-testid="admin-logout">
              退出 <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="admin-page-head">
          <div>
            <p className="admin-kicker">Content / {scope}</p>
            <h1>{currentPage.label}</h1>
            <p>修改此页面的主要文案。恢复默认会删除覆盖值，继续使用源码文案。</p>
          </div>
          <div className="admin-actions">
            <a className="admin-button admin-button--secondary" href={currentPage.preview} target="_blank" rel="noreferrer" data-testid="admin-preview">
              预览 <ExternalLink size={16} aria-hidden="true" />
            </a>
            <button
              className="admin-button admin-button--primary"
              type="button"
              onClick={save}
              disabled={!dirty || status === "saving"}
              data-testid="admin-save"
            >
              保存 <Save size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={`admin-message admin-message--${status}`} role="status">
          <span>{message || (dirty ? "有未保存修改" : "当前页面已同步")}</span>
          {content?.updatedBy ? (
            <span className="admin-meta">
              {content.updatedBy.username} / {new Date(content.updatedAt).toLocaleString("zh-CN")}
            </span>
          ) : null}
        </div>

        <div className="admin-fields" aria-busy={status === "loading" || status === "saving"}>
          {status === "loading" && !content ? <p className="admin-empty">{message}</p> : null}
          {content?.fields.map((field) => (
            <section className="admin-field" key={field.id}>
              <div className="admin-field__label">
                <label htmlFor={`admin-${field.id}`}>{field.label}</label>
                <span>{field.id}</span>
              </div>
              <div className="admin-field__control">
                {field.type === "multi" ? (
                  <textarea
                    id={`admin-${field.id}`}
                    value={draft[field.id] ?? ""}
                    maxLength={field.maxLength}
                    onChange={(event) => {
                      setDraft((current) => ({ ...current, [field.id]: event.target.value }));
                      setResets((current) => {
                        const next = new Set(current);
                        next.delete(field.id);
                        return next;
                      });
                    }}
                    data-testid={`admin-field-${field.id}`}
                  />
                ) : (
                  <input
                    id={`admin-${field.id}`}
                    value={draft[field.id] ?? ""}
                    maxLength={field.maxLength}
                    onChange={(event) => {
                      setDraft((current) => ({ ...current, [field.id]: event.target.value }));
                      setResets((current) => {
                        const next = new Set(current);
                        next.delete(field.id);
                        return next;
                      });
                    }}
                    data-testid={`admin-field-${field.id}`}
                  />
                )}
                <div className="admin-field__default">
                  <span><strong>源码默认</strong>{field.defaultValue || "（空）"}</span>
                  <button className="admin-button admin-button--tiny" type="button" onClick={() => resetField(field)} title="恢复源码默认值" data-testid={`admin-reset-${field.id}`}>
                    <RotateCcw size={15} aria-hidden="true" />
                    恢复默认
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
