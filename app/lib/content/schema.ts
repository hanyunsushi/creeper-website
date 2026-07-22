import type { ContentField, ContentScope } from "./types";

const field = (
  scope: ContentScope,
  id: string,
  label: string,
  type: ContentField["type"] = "single",
  maxLength = type === "multi" ? 1200 : 240,
  lineCount?: number,
): ContentField => ({ scope, id, label, type, maxLength, lineCount });

export const contentFields: ContentField[] = [
  field("global", "brand-link", "品牌名称"),
  field("global", "nav-services-label", "导航：服务"),
  field("global", "nav-method", "导航：共创机制"),
  field("global", "nav-pricing", "导航：方案价格"),
  field("global", "nav-docs", "导航：文档"),
  field("global", "nav-contact", "导航：联系"),
  field("global", "nav-login", "导航：登录"),
  field("global", "nav-register-label", "导航：注册"),
  field("global", "nav-service-sprint-title", "服务菜单：影像制作"),
  field("global", "nav-service-system-title", "服务菜单：品牌与 IP 运营"),
  field("global", "nav-service-partner-title", "服务菜单：内容创意与运营"),
  field("global", "footer-tagline", "页脚：品牌说明", "multi"),
  field("global", "footer-service-title", "页脚分组：服务"),
  field("global", "footer-service-sprint", "页脚服务：影像制作"),
  field("global", "footer-service-system", "页脚服务：品牌与 IP 运营"),
  field("global", "footer-service-partner", "页脚服务：内容创意与运营"),
  field("global", "footer-scenes-title", "页脚分组：场景"),
  field("global", "footer-scene-pillars", "页脚场景：三支柱"),
  field("global", "footer-scene-services", "页脚场景：合作框架"),
  field("global", "footer-scene-work", "页脚场景：共创场景"),
  field("global", "footer-method-title", "页脚分组：方法"),
  field("global", "footer-method-brief", "页脚方法：Co-brief"),
  field("global", "footer-method-create", "页脚方法：Co-create"),
  field("global", "footer-method-build", "页脚方法：Co-build"),
  field("global", "footer-method-launch", "页脚方法：Co-launch"),
  field("global", "footer-method-grow", "页脚方法：Co-grow"),
  field("global", "footer-resources-title", "页脚分组：资源"),
  field("global", "footer-resource-docs", "页脚资源：文档中心"),
  field("global", "footer-resource-faq", "页脚资源：常见问题"),
  field("global", "footer-resource-diagnosis", "页脚资源：品牌诊断"),
  field("global", "footer-account-title", "页脚分组：账户"),
  field("global", "footer-account-login", "页脚账户：登录"),
  field("global", "footer-account-register", "页脚账户：开始合作"),
  field("global", "footer-account-contact", "页脚账户：联系我们"),

  field("home", "hero-title-en", "首页：英文轮换主标题", "multi", 90, 2),
  field("home", "hero-title-zh", "首页：中文轮换主标题", "multi", 90, 2),
  field("home", "hero-lead", "首页：主说明", "multi"),
  field("home", "hero-primary", "首页：主行动"),
  field("home", "hero-secondary", "首页：次行动"),
  field("home", "stance-title", "首页：品牌姿态标题"),
  field("home", "stance-lead", "首页：品牌姿态说明", "multi"),
  field("home", "pillars-title", "首页：三支柱标题"),
  field("home", "pillars-lead", "首页：三支柱说明", "multi"),
  field("home", "services-title", "首页：服务标题"),
  field("home", "services-lead", "首页：服务说明", "multi"),
  field("home", "tab-b2b", "首页：企业品牌标签"),
  field("home", "tab-culture", "首页：文旅与空间标签"),
  field("home", "tab-creator", "首页：创作者与小店标签"),
  field("home", "method-title", "首页：共创机制标题"),
  field("home", "method-lead", "首页：共创机制说明", "multi"),
  field("home", "work-title", "首页：共创场景标题"),
  field("home", "work-lead", "首页：共创场景说明", "multi"),
  field("home", "cta-title", "首页：末段行动标题"),
  field("home", "cta-lead", "首页：末段行动说明", "multi"),

  field("login", "auth-quote", "登录页：左侧标题"),
  field("login", "auth-aside-text", "登录页：左侧说明", "multi"),
  field("login", "login-title", "登录页：标题"),
  field("login", "login-sub-copy", "登录页：标题说明", "multi"),
  field("login", "login-submit", "登录页：提交按钮"),
  field("login", "login-status", "登录页：表单提示", "multi"),

  field("register", "auth-quote", "注册页：左侧标题"),
  field("register", "auth-aside-text", "注册页：左侧说明", "multi"),
  field("register", "register-title", "注册页：标题"),
  field("register", "register-sub-copy", "注册页：标题说明", "multi"),
  field("register", "register-submit", "注册页：提交按钮"),
  field("register", "register-status", "注册页：表单提示", "multi"),

  field("team", "team-title", "团队页：标题", "multi", 180, 2),
  field("team", "team-lead", "团队页：说明", "multi"),
  field("team", "team-openings-title", "团队页：开放协作标题"),
  field("team", "team-openings-lead", "团队页：开放协作说明", "multi"),
  field("team", "team-capabilities-title", "团队页：共同能力标题"),
  field("team", "team-capabilities-lead", "团队页：共同能力说明", "multi"),
  field("team", "team-process-title", "团队页：合作流程标题"),
  field("team", "team-life-title", "团队页：工作日常标题"),
  field("team", "team-life-lead", "团队页：工作日常说明", "multi"),
  field("team", "team-life-detail", "团队页：工作日常补充", "multi"),
  field("team", "team-support-title", "团队页：福利标题"),
  field("team", "team-support-lead", "团队页：福利说明", "multi"),

  field("contact", "contact-title", "联系页：标题"),
  field("contact", "contact-lead", "联系页：说明", "multi"),
  field("contact", "contact-submit", "联系页：表单按钮"),
  field("contact", "contact-direct", "联系页：直接联系按钮"),
  field("contact", "contact-status", "联系页：表单提示", "multi"),

  field("pricing", "pricing-title", "价格页：标题"),
  field("pricing", "pricing-lead", "价格页：说明", "multi"),
  field("pricing", "plan-ignition-title", "价格页：启动冲刺标题"),
  field("pricing", "plan-ignition-copy", "价格页：启动冲刺说明", "multi"),
  field("pricing", "plan-ignition-cta", "价格页：启动冲刺按钮"),
  field("pricing", "plan-system-title", "价格页：品牌系统标题"),
  field("pricing", "plan-system-copy", "价格页：品牌系统说明", "multi"),
  field("pricing", "plan-system-cta", "价格页：品牌系统按钮"),
  field("pricing", "plan-annual-title", "价格页：年度共创标题"),
  field("pricing", "plan-annual-copy", "价格页：年度共创说明", "multi"),
  field("pricing", "plan-annual-cta", "价格页：年度共创按钮"),
  field("pricing", "pricing-compare-title", "价格页：对比标题"),
  field("pricing", "pricing-faq-title", "价格页：常见问题标题"),
  field("pricing-v1", "pricing-title", "旧价格页：标题"),
  field("pricing-v1", "pricing-lead", "旧价格页：说明", "multi"),
  field("pricing-v1", "plan-ignition-title", "旧价格页：启动冲刺标题"),
  field("pricing-v1", "plan-ignition-copy", "旧价格页：启动冲刺说明", "multi"),
  field("pricing-v1", "plan-ignition-cta", "旧价格页：启动冲刺按钮"),
  field("pricing-v1", "plan-system-title", "旧价格页：品牌系统标题"),
  field("pricing-v1", "plan-system-copy", "旧价格页：品牌系统说明", "multi"),
  field("pricing-v1", "plan-system-cta", "旧价格页：品牌系统按钮"),
  field("pricing-v1", "plan-annual-title", "旧价格页：年度共创标题"),
  field("pricing-v1", "plan-annual-copy", "旧价格页：年度共创说明", "multi"),
  field("pricing-v1", "plan-annual-cta", "旧价格页：年度共创按钮"),
  field("pricing-v1", "pricing-compare-title", "旧价格页：对比标题"),
  field("pricing-v1", "pricing-faq-title", "旧价格页：常见问题标题"),

  field("docs", "docs-overview-title", "文档页：总览标题"),
  field("docs", "docs-principles-title", "文档页：共创原则标题"),
  field("docs", "docs-diagnosis-title", "文档页：品牌诊断标题"),
  field("docs", "docs-cocreate-title", "文档页：共创机制标题"),
  field("docs", "docs-delivery-title", "文档页：交付物标题"),
  field("docs", "docs-launch-title", "文档页：发布与排期标题"),
  field("docs", "docs-faq-title", "文档页：常见问题标题"),
];

const fieldsByScope = new Map<ContentScope, ContentField[]>();
for (const item of contentFields) {
  const current = fieldsByScope.get(item.scope) ?? [];
  current.push(item);
  fieldsByScope.set(item.scope, current);
}

export const contentFieldsForScope = (scope: ContentScope) =>
  fieldsByScope.get(scope) ?? [];

export function validateScopeOverrides(
  scope: ContentScope,
  values: Record<string, unknown>,
) {
  const available = new Map(contentFieldsForScope(scope).map((item) => [item.id, item]));
  const result: Record<string, string | null> = {};

  for (const [id, value] of Object.entries(values)) {
    const definition = available.get(id);
    if (!definition) throw new Error(`Unknown content field: ${scope}.${id}`);
    if (value !== null && typeof value !== "string") {
      throw new Error(`Content field must be text or null: ${scope}.${id}`);
    }
    if (typeof value === "string" && value.length > definition.maxLength) {
      throw new Error(`Content field is too long: ${scope}.${id}`);
    }
    if (typeof value === "string" && value.includes("\0")) {
      throw new Error(`Content field contains invalid characters: ${scope}.${id}`);
    }
    if (typeof value === "string" && definition.lineCount) {
      const lines = value.replace(/\r\n?/g, "\n").split("\n");
      if (lines.length !== definition.lineCount || lines.some((line) => !line.trim())) {
        throw new Error(
          `Content field must contain exactly ${definition.lineCount} non-empty lines: ${scope}.${id}`,
        );
      }
    }
    result[id] = value;
  }
  return result;
}
