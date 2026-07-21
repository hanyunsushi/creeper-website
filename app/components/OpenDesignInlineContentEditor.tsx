"use client";

import { Check, LogOut, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ContentScope } from "../lib/content/types";

type AdminUser = {
  id: number;
  username: string;
  email: string;
  role: "admin" | "user";
};

type EditableField = {
  scope: ContentScope;
  id: string;
  label: string;
  type: "single" | "multi";
  maxLength: number;
  lineCount?: number;
  defaultValue: string;
  overrideValue: string | null;
  value: string;
};

type ScopeResponse = {
  scope: ContentScope;
  fields: Omit<EditableField, "scope">[];
};

type ActiveEdit = {
  element: HTMLElement;
  field: EditableField;
};

const fetchJson = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
};

const normalizeEditableText = (value: string) =>
  value.replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n");

const placeCaretAtEnd = (element: HTMLElement) => {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
};

export default function OpenDesignInlineContentEditor({
  scopes,
  initialUser,
}: {
  scopes: ContentScope[];
  initialUser: AdminUser | null;
}) {
  const [enabled, setEnabled] = useState(false);
  const [fields, setFields] = useState<EditableField[]>([]);
  const [active, setActive] = useState<ActiveEdit | null>(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");
  const activeRef = useRef<ActiveEdit | null>(null);
  const dirtyRef = useRef(false);

  const dirty = Boolean(active && draft !== active.field.value);
  activeRef.current = active;
  dirtyRef.current = dirty;
  const fieldById = useMemo(() => new Map(fields.map((field) => [field.id, field])), [fields]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("edit") === "content";
    if (!requested) return;
    if (initialUser?.role === "admin") {
      setEnabled(true);
      return;
    }

    let active = true;
    void fetchJson<{ user: AdminUser }>("/api/auth/me")
      .then(({ user }) => {
        if (!active) return;
        if (user.role === "admin") {
          setEnabled(true);
          return;
        }
        window.location.assign("/");
      })
      .catch(() => {
        if (!active) return;
        const next = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        window.location.assign(`/login?next=${encodeURIComponent(next)}`);
      });
    return () => { active = false; };
  }, [initialUser]);

  useEffect(() => {
    if (!enabled) return;
    setStatus("loading");
    setMessage("正在读取文案");
    void Promise.all(scopes.map((scope) => fetchJson<ScopeResponse>(`/api/admin/content/${scope}`)))
      .then((responses) => {
        setFields(responses.flatMap((response) => response.fields.map((field) => ({ ...field, scope: response.scope }))));
        setStatus("ready");
        setMessage("选择文案");
      })
      .catch((error) => {
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "文案读取失败");
      });
  }, [enabled, scopes]);

  const closeEdit = useCallback((value: string) => {
    const current = activeRef.current;
    if (current) {
      current.element.textContent = value;
      current.element.contentEditable = "false";
      current.element.removeAttribute("data-content-editing");
      current.element.blur();
    }
    activeRef.current = null;
    setActive(null);
    setDraft("");
  }, []);

  const startEdit = useCallback((element: HTMLElement, field: EditableField) => {
    const current = activeRef.current;
    if (current?.element === element) return;
    if (dirtyRef.current && !window.confirm("当前文案尚未保存，确定切换吗？")) return;
    if (current) {
      current.element.textContent = current.field.value;
      current.element.contentEditable = "false";
      current.element.removeAttribute("data-content-editing");
    }
    element.textContent = field.value;
    element.contentEditable = "true";
    element.spellcheck = true;
    element.dataset.contentEditing = "true";
    element.focus({ preventScroll: true });
    placeCaretAtEnd(element);
    const next = { element, field };
    activeRef.current = next;
    setActive(next);
    setDraft(field.value);
    setMessage(field.label);
  }, []);

  useEffect(() => {
    if (!enabled || !fields.length) return;
    document.documentElement.classList.add("od-content-editing");

    const decorate = () => {
      document.querySelectorAll<HTMLElement>('[data-od-id]').forEach((element) => {
        const field = fieldById.get(element.dataset.odId || "");
        if (!field) return;
        element.dataset.contentEditable = "true";
        element.dataset.contentScope = field.scope;
      });
    };
    decorate();

    const observer = new MutationObserver(decorate);
    observer.observe(document.body, { childList: true, subtree: true });

    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest(".od-inline-editor")) return;
      const element = (event.target as Element | null)?.closest<HTMLElement>('[data-content-editable="true"]');
      if (!element) return;
      const field = fieldById.get(element.dataset.odId || "");
      if (!field) return;
      event.preventDefault();
      event.stopPropagation();
      startEdit(element, field);
    };

    const onInput = (event: Event) => {
      const current = activeRef.current;
      if (!current || event.target !== current.element) return;
      setDraft(normalizeEditableText(current.element.innerText));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const current = activeRef.current;
      if (!current || event.target !== current.element) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeEdit(current.field.value);
      }
      if (event.key === "Enter" && current.field.type === "single") event.preventDefault();
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.documentElement.classList.remove("od-content-editing");
      document.querySelectorAll<HTMLElement>('[data-content-editable="true"]').forEach((element) => {
        element.removeAttribute("data-content-editable");
        element.removeAttribute("data-content-scope");
        element.removeAttribute("data-content-editing");
        element.contentEditable = "false";
      });
    };
  }, [closeEdit, enabled, fieldById, fields.length, startEdit]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const updateField = (response: ScopeResponse, id: string) => {
    const updated = response.fields.find((field) => field.id === id);
    if (!updated) return null;
    const next = { ...updated, scope: response.scope };
    setFields((current) => current.map((field) => field.scope === next.scope && field.id === id ? next : field));
    return next;
  };

  const save = async () => {
    if (!active || !dirty) return;
    setStatus("saving");
    setMessage("正在保存");
    try {
      const response = await fetchJson<ScopeResponse>(`/api/admin/content/${active.field.scope}`, {
        method: "PUT",
        body: JSON.stringify({ overrides: { [active.field.id]: draft } }),
      });
      const updated = updateField(response, active.field.id);
      closeEdit(updated?.value ?? draft);
      setStatus("ready");
      setMessage("已保存");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "保存失败");
    }
  };

  const reset = async () => {
    if (!active) return;
    setStatus("saving");
    setMessage("正在恢复");
    try {
      const response = await fetchJson<ScopeResponse>(`/api/admin/content/${active.field.scope}`, {
        method: "PUT",
        body: JSON.stringify({ overrides: { [active.field.id]: null } }),
      });
      const updated = updateField(response, active.field.id);
      closeEdit(updated?.value ?? active.field.defaultValue);
      setStatus("ready");
      setMessage("已恢复默认");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "恢复失败");
    }
  };

  const exit = () => {
    if (dirty && !window.confirm("当前文案尚未保存，确定退出编辑吗？")) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("edit");
    window.location.assign(`${url.pathname}${url.search}${url.hash}`);
  };

  if (!enabled) return null;

  return (
    <aside className="od-inline-editor" aria-label="文案编辑" data-testid="inline-content-editor">
      <div className="od-inline-editor__identity">
        <span>Content</span>
        <strong>{active?.field.label || message || "文案编辑"}</strong>
      </div>
      <div className="od-inline-editor__actions">
        {active ? (
          <>
            <button className="btn tiny" type="button" onClick={() => void reset()} disabled={status === "saving"} title="恢复默认" aria-label="恢复默认" data-testid="inline-edit-reset">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
            <button className="btn tiny" type="button" onClick={() => closeEdit(active.field.value)} disabled={status === "saving"} title="取消修改" aria-label="取消修改" data-testid="inline-edit-cancel">
              <X size={16} aria-hidden="true" />
            </button>
            <button className="btn primary" type="button" onClick={() => void save()} disabled={!dirty || status === "saving"} title="保存" aria-label="保存" data-testid="inline-edit-save">
              <Check size={16} aria-hidden="true" />
            </button>
          </>
        ) : null}
        <button className="btn tiny" type="button" onClick={exit} title="退出编辑" aria-label="退出编辑" data-testid="inline-edit-exit">
          <LogOut size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
