export const CONTENT_SCOPES = [
  "global",
  "home",
  "login",
  "register",
  "team",
  "contact",
  "pricing",
  "pricing-v1",
  "docs",
] as const;

export type ContentScope = (typeof CONTENT_SCOPES)[number];

export type ContentField = {
  scope: ContentScope;
  id: string;
  label: string;
  type: "single" | "multi";
  maxLength: number;
  lineCount?: number;
};

export type ContentOverrides = Partial<
  Record<ContentScope, Record<string, string>>
>;

export const isContentScope = (value: string): value is ContentScope =>
  CONTENT_SCOPES.includes(value as ContentScope);
