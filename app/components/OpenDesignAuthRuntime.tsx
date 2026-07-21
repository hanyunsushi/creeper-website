"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

type PublicUser = {
  id: number;
  username: string;
  email: string;
  role: "admin" | "user";
};

type InitialTopbarUser = PublicUser;

type PublicSettings = {
  registration_enabled: boolean;
  email_verify_enabled: boolean;
  invitation_code_enabled: boolean;
  turnstile_enabled: boolean;
  turnstile_site_key: string;
  login_agreement_enabled?: boolean;
  login_agreement_mode?: string;
  login_agreement_documents?: Array<{ id: string; title: string }>;
  sub2_public_url: string;
};

type SessionState =
  | { status: "anonymous" }
  | { status: "authenticated"; user: PublicUser };

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      callback(token: string): void;
      "expired-callback"(): void;
      "error-callback"(): void;
    },
  ): string;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let settingsRequest: Promise<PublicSettings> | undefined;
let turnstileScriptRequest: Promise<void> | undefined;
const TERMS_REQUIRED_MESSAGE = "请先阅读并同意相关条款后再继续。";

const fetchJson = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const body = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(body.error || "请求暂时无法完成，请稍后重试。");
  return body;
};

const getSettings = () => {
  settingsRequest ??= fetchJson<PublicSettings>("/api/auth/settings");
  return settingsRequest;
};

const getInput = (form: HTMLFormElement, name: string) =>
  form.elements.namedItem(name) as HTMLInputElement | null;

const showSetting = (container: HTMLElement | null, visible: boolean) => {
  if (!container) return;
  container.hidden = !visible;
  container.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button").forEach((control) => {
    control.disabled = !visible;
  });
};

const setStatus = (form: HTMLFormElement, message: string, state?: "error" | "ok") => {
  const status = form.querySelector<HTMLElement>("[data-form-status]");
  if (!status) return;
  status.textContent = message;
  status.className = `form-status${state ? ` is-${state}` : ""}`;
};

const setFieldError = (input: HTMLInputElement | null, message = "") => {
  if (!input) return;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  const error = input.closest(".field")?.querySelector<HTMLElement>(".field-error");
  if (error) error.textContent = message;
};

const validateForm = (form: HTMLFormElement) => {
  const invalidInputs: HTMLInputElement[] = [];
  form.querySelectorAll<HTMLInputElement>("input:not(:disabled)").forEach((input) => {
    let message = "";
    const value = input.value.trim();
    if (input.required && input.type === "checkbox" && !input.checked) message = TERMS_REQUIRED_MESSAGE;
    else if (input.required && !value) message = "此项为必填。";
    else if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      message = "请填写有效的邮箱地址。";
    } else if (input.dataset.min && value.length < Number(input.dataset.min)) {
      message = `至少 ${input.dataset.min} 个字符。`;
    } else if (input.dataset.match && value !== getInput(form, input.dataset.match)?.value) {
      message = "两次输入不一致。";
    }
    setFieldError(input, message);
    if (message) invalidInputs.push(input);
  });
  invalidInputs[0]?.focus();
  return invalidInputs.length === 0;
};

const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve();
  if (turnstileScriptRequest) return turnstileScriptRequest;
  turnstileScriptRequest = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("人机验证加载失败，请刷新后重试。"));
    document.head.appendChild(script);
  });
  return turnstileScriptRequest;
};

const agreementNodes = (settings: PublicSettings) => {
  const fragment = document.createDocumentFragment();
  fragment.append("我已阅读并同意 ");
  const documents = settings.login_agreement_documents ?? [];
  if (!documents.length) {
    fragment.append("登录协议");
    return fragment;
  }
  documents.forEach((agreementDocument, index) => {
    if (index) fragment.append("、");
    const link = document.createElement("a");
    link.href = `${settings.sub2_public_url}/legal/${encodeURIComponent(agreementDocument.id)}`;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = agreementDocument.title;
    fragment.append(link);
  });
  fragment.append("。");
  return fragment;
};

function AccountActions({
  session,
  labels,
  onLogout,
}: {
  session: SessionState;
  labels: { login: string; register: string };
  onLogout(): void;
}) {
  if (session.status === "anonymous") {
    return (
      <>
        <a className="nav-item nav-login" href="/login" data-od-id="nav-login">{labels.login}</a>
        <div className="split-cta split-menu" aria-label="开始合作" data-split-menu data-od-id="header-split-cta">
          <a href="/contact" data-od-id="nav-register-label">{labels.register}</a>
          <div className="split-menu-control" data-split-menu-control>
            <button className="split-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="collaboration-menu-runtime" aria-label="打开开始合作菜单">
              <span className="caret" aria-hidden="true" />
            </button>
            <div className="split-menu-panel" role="menu" aria-label="开始合作入口" aria-hidden="true" id="collaboration-menu-runtime">
              <div className="dropdown is-action-menu">
                <div className="action-menu-group">
                  <div className="action-menu-label">关于我们</div>
                  <ul className="action-menu-list" role="none"><li role="none"><a href="/team" role="menuitem" tabIndex={-1}>团队介绍</a></li></ul>
                </div>
                <div className="action-menu-group">
                  <div className="action-menu-label">合作</div>
                  <ul className="action-menu-list" role="none">
                    <li role="none"><a href="/pricing" role="menuitem" tabIndex={-1}>方案价格</a></li>
                    <li role="none"><a href="/contact" role="menuitem" tabIndex={-1}>联系团队</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthenticatedAccountActions user={session.user} onLogout={onLogout} />
      <div className="split-cta split-menu" aria-label="开始合作" data-split-menu data-testid="auth-collaboration-cta">
        <a href="/contact" data-od-id="nav-register-label">{labels.register}</a>
        <div className="split-menu-control" data-split-menu-control>
          <button className="split-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="collaboration-menu-auth-runtime" aria-label="打开开始合作菜单">
            <span className="caret" aria-hidden="true" />
          </button>
          <div className="split-menu-panel" role="menu" aria-label="开始合作入口" aria-hidden="true" id="collaboration-menu-auth-runtime">
            <div className="dropdown is-action-menu">
              <div className="action-menu-group">
                <div className="action-menu-label">关于我们</div>
                <ul className="action-menu-list" role="none"><li role="none"><a href="/team" role="menuitem" tabIndex={-1}>团队介绍</a></li></ul>
              </div>
              <div className="action-menu-group">
                <div className="action-menu-label">合作</div>
                <ul className="action-menu-list" role="none">
                  <li role="none"><a href="/pricing" role="menuitem" tabIndex={-1}>方案价格</a></li>
                  <li role="none"><a href="/contact" role="menuitem" tabIndex={-1}>联系团队</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function AuthenticatedAccountActions({ user, onLogout }: { user: PublicUser; onLogout(): void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dashboardUrl, setDashboardUrl] = useState<string | null>(null);
  const menuRoot = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (user.role !== "admin") return;
    void getSettings()
      .then((settings) => setDashboardUrl(`${settings.sub2_public_url}/admin/dashboard`))
      .catch(() => setDashboardUrl(null));
  }, [user.role]);

  useEffect(() => {
    if (!menuOpen) return;
    window.dispatchEvent(new Event("od-account-menu-open"));
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!menuRoot.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [menuOpen]);

  useEffect(() => {
    const closeForMobileNavigation = () => setMenuOpen(false);
    window.addEventListener("od-mobile-nav-open", closeForMobileNavigation);
    return () => window.removeEventListener("od-mobile-nav-open", closeForMobileNavigation);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setMenuOpen(false);
      trigger.current?.focus();
    }
    if (event.key === "ArrowDown" && event.target === trigger.current) {
      event.preventDefault();
      setMenuOpen(true);
      requestAnimationFrame(() => {
        menuRoot.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
      });
    }
  };

  return (
    <div className="auth-session-actions" data-testid="auth-session-actions">
      <div
        ref={menuRoot}
        className={`auth-account-menu${menuOpen ? " is-open" : ""}`}
        onMouseEnter={() => setMenuOpen(true)}
        onMouseLeave={() => setMenuOpen(false)}
        onFocus={() => setMenuOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
        }}
        onKeyDown={handleKeyDown}
      >
        <button
          ref={trigger}
          className="nav-item auth-account-trigger"
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          data-testid="auth-account-trigger"
          onClick={() => setMenuOpen(true)}
        >
          <span data-testid="auth-session-name">{user.username || user.email}</span>
          <span className="caret" aria-hidden="true" />
        </button>
        <div
          className="auth-account-panel"
          role="menu"
          aria-label="账户操作"
          aria-hidden={!menuOpen}
          data-testid="auth-account-menu"
        >
          <div className="mega mega-single auth-account-paper">
            {user.role === "admin" ? (
              <>
                <a className="mega-card" href="/?edit=content" role="menuitem" tabIndex={menuOpen ? 0 : -1} data-testid="auth-admin-link">
                  <strong>编辑网站文案</strong>
                </a>
                {dashboardUrl ? (
                  <a className="mega-card" href={dashboardUrl} target="_blank" rel="noreferrer" role="menuitem" tabIndex={menuOpen ? 0 : -1} data-testid="auth-sub2-dashboard">
                    <strong>Kreeper &amp; AI 后台</strong>
                  </a>
                ) : null}
              </>
            ) : null}
            <button
              className="mega-card"
              type="button"
              role="menuitem"
              tabIndex={menuOpen ? 0 : -1}
              onClick={onLogout}
              data-testid="auth-logout"
            >
              <strong>退出登录</strong>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const sameUser = (left: PublicUser | undefined, right: PublicUser) =>
  left?.id === right.id &&
  left.username === right.username &&
  left.email === right.email &&
  left.role === right.role;

export default function OpenDesignAuthRuntime({
  page,
  initialUser = null,
}: {
  page: string;
  initialUser?: InitialTopbarUser | null;
}) {
  const [navHost, setNavHost] = useState<HTMLElement | null>(null);
  const [session, setSession] = useState<SessionState>(() =>
    initialUser ? { status: "authenticated", user: initialUser } : { status: "anonymous" },
  );
  const [navLabels, setNavLabels] = useState({ login: "登陆", register: "开始合作" });

  useLayoutEffect(() => {
    const host = document.querySelector<HTMLElement>('[data-od-id="nav-actions"]');
    if (host) {
      setNavLabels({
        login: host.querySelector<HTMLElement>('[data-od-id="nav-login"]')?.textContent?.trim() || "登陆",
        register: host.querySelector<HTMLElement>('[data-od-id="nav-register-label"]')?.textContent?.trim() || "开始合作",
      });
      host.replaceChildren();
      setNavHost(host);
    }

  }, [page]);

  useEffect(() => {
    let active = true;
    void fetchJson<{ user: PublicUser }>("/api/auth/me").then((result) => {
      if (!active) return;
      setSession((current) =>
        current.status === "authenticated" && sameUser(current.user, result.user)
          ? current
          : { status: "authenticated", user: result.user },
      );
    }).catch(() => undefined);
    return () => { active = false; };
  }, [page]);

  useEffect(() => {
    if (navHost) window.dispatchEvent(new Event("od-topbar-ready"));
  }, [navHost, session.status]);

  useEffect(() => {
    const form = document.querySelector<HTMLFormElement>(`[data-auth-form="${page}"]`);
    if (!form || (page !== "login" && page !== "register")) return;

    const controller = new AbortController();
    let twoFactor = false;
    let turnstileToken = "";
    let turnstileWidgetId: string | undefined;
    let countdownTimer: ReturnType<typeof setInterval> | undefined;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const initialSubmitLabel = submit?.textContent ?? "提交";

    const configure = async () => {
      try {
        const settings = await getSettings();

        const turnstileContainer = form.querySelector<HTMLElement>("[data-auth-turnstile]");
        showSetting(turnstileContainer, settings.turnstile_enabled);
        if (settings.turnstile_enabled && turnstileContainer) {
          await loadTurnstile();
          if (!controller.signal.aborted && window.turnstile) {
            turnstileWidgetId = window.turnstile.render(turnstileContainer, {
              sitekey: settings.turnstile_site_key,
              callback: (token) => { turnstileToken = token; },
              "expired-callback": () => { turnstileToken = ""; },
              "error-callback": () => { turnstileToken = ""; },
            });
          }
        }

        if (page === "login") {
          const agreement = form.querySelector<HTMLElement>("[data-auth-login-agreement]");
          showSetting(agreement, true);
          if (settings.login_agreement_enabled === true) {
            form.querySelector<HTMLElement>("[data-auth-login-agreement-label]")
              ?.replaceChildren(agreementNodes(settings));
          }
          return;
        }

        if (!settings.registration_enabled) {
          if (submit) submit.disabled = true;
          setStatus(form, "Kreeper & AI 当前未开放注册，请使用已有账号登录。", "error");
          return;
        }
        showSetting(form.querySelector("[data-auth-email-verify]"), settings.email_verify_enabled);
        showSetting(form.querySelector("[data-auth-invitation]"), settings.invitation_code_enabled);
        const registerAgreement = form.querySelector<HTMLElement>("[data-auth-register-agreement]");
        if (registerAgreement && settings.login_agreement_enabled) {
          registerAgreement.replaceChildren(agreementNodes(settings));
        }

      } catch (error) {
        setStatus(form, error instanceof Error ? error.message : "无法读取 Kreeper & AI 登录设置。", "error");
      }
    };

    const sendCode = async () => {
      const email = getInput(form, "email");
      setFieldError(email);
      if (!email?.value.trim()) {
        setFieldError(email, "请先填写邮箱。");
        email?.focus();
        return;
      }
      const button = form.querySelector<HTMLButtonElement>("[data-auth-send-code]");
      if (button) button.disabled = true;
      try {
        const result = await fetchJson<{ countdown: number }>("/api/auth/send-code", {
          method: "POST",
          body: JSON.stringify({ email: email.value.trim(), turnstile_token: turnstileToken || undefined }),
        });
        let remaining = result.countdown;
        if (button) button.textContent = `${remaining}s 后重发`;
        countdownTimer = setInterval(() => {
          remaining -= 1;
          if (button) button.textContent = remaining > 0 ? `${remaining}s 后重发` : "发送验证码";
          if (remaining <= 0) {
            if (button) button.disabled = false;
            if (countdownTimer) clearInterval(countdownTimer);
          }
        }, 1000);
      } catch (error) {
        if (button) button.disabled = false;
        setStatus(form, error instanceof Error ? error.message : "验证码发送失败。", "error");
      }
    };

    const handleSubmit = async (event: SubmitEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!validateForm(form)) {
        const firstInvalid = form.querySelector<HTMLInputElement>('input[aria-invalid="true"]');
        setStatus(form, firstInvalid?.type === "checkbox" ? TERMS_REQUIRED_MESSAGE : "请检查表单后再继续。", "error");
        return;
      }
      if (submit) {
        submit.disabled = true;
        submit.textContent = "正在提交…";
      }
      try {
        let result: { user?: PublicUser; requires_2fa?: boolean; username_sync_pending?: boolean };
        if (page === "login") {
          const endpoint = twoFactor ? "/api/auth/login/2fa" : "/api/auth/login";
          result = await fetchJson(endpoint, {
            method: "POST",
            body: JSON.stringify(twoFactor
              ? { totp_code: getInput(form, "totp_code")?.value.trim(), remember: getInput(form, "remember")?.checked ?? true }
              : {
                  email: getInput(form, "email")?.value.trim(),
                  password: getInput(form, "password")?.value,
                  remember: getInput(form, "remember")?.checked ?? true,
                  agreement_accepted: getInput(form, "agreement")?.checked === true,
                  turnstile_token: turnstileToken || undefined,
                }),
          });
          if (result.requires_2fa) {
            twoFactor = true;
            showSetting(form.querySelector("[data-auth-two-factor]"), true);
            if (submit) {
              submit.disabled = false;
              submit.textContent = "验证并登录";
            }
            getInput(form, "totp_code")?.focus();
            setStatus(form, "请输入 Kreeper & AI 双重验证码。", "ok");
            return;
          }
        } else {
          result = await fetchJson("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
              username: getInput(form, "username")?.value.trim(),
              email: getInput(form, "email")?.value.trim(),
              password: getInput(form, "password")?.value,
              confirm: getInput(form, "confirm")?.value,
              verify_code: getInput(form, "verify_code")?.value.trim() || undefined,
              invitation_code: getInput(form, "invitation_code")?.value.trim() || undefined,
              turnstile_token: turnstileToken || undefined,
            }),
          });
          if (result.username_sync_pending) {
            await fetchJson("/api/auth/username", {
              method: "POST",
              body: JSON.stringify({ username: getInput(form, "username")?.value.trim() }),
            });
          }
        }

        if (result.user) setSession({ status: "authenticated", user: result.user });
        setStatus(form, page === "login" ? "登录成功，正在进入…" : "账户已写入 Kreeper & AI，正在进入…", "ok");
        const next = new URLSearchParams(window.location.search).get("next");
        const destination = next?.startsWith("/") && !next.startsWith("//")
          ? next
          : result.user?.role === "admin" ? "/?edit=content" : "/";
        window.location.assign(destination);
      } catch (error) {
        setStatus(form, error instanceof Error ? error.message : "请求失败，请稍后重试。", "error");
        if (submit) {
          submit.disabled = false;
          submit.textContent = twoFactor ? "验证并登录" : initialSubmitLabel;
        }
      }
    };

    const sendCodeButton = form.querySelector<HTMLButtonElement>("[data-auth-send-code]");
    sendCodeButton?.addEventListener("click", sendCode);
    form.addEventListener("submit", handleSubmit);
    void configure();

    return () => {
      controller.abort();
      sendCodeButton?.removeEventListener("click", sendCode);
      form.removeEventListener("submit", handleSubmit);
      if (countdownTimer) clearInterval(countdownTimer);
      if (turnstileWidgetId && window.turnstile) window.turnstile.remove(turnstileWidgetId);
    };
  }, [page]);

  const logout = async () => {
    try {
      await fetchJson("/api/auth/logout", { method: "POST", body: "{}" });
    } finally {
      setSession({ status: "anonymous" });
      window.location.assign("/");
    }
  };

  return navHost
    ? createPortal(
        <AccountActions session={session} labels={navLabels} onLogout={logout} />,
        navHost,
      )
    : null;
}
