export type Sub2Envelope<T> = {
  code: number;
  message: string;
  reason?: string;
  metadata?: Record<string, string>;
  data?: T;
};

export type Sub2Role = "admin" | "user";

export type Sub2User = {
  id: number;
  username: string;
  email: string;
  role: Sub2Role;
  status: "active" | "disabled";
  avatar_url?: string | null;
  run_mode?: "standard" | "simple";
};

export type Sub2TokenPair = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type: string;
};

export type Sub2AuthResponse = Sub2TokenPair & {
  user: Sub2User;
};

export type Sub2TwoFactorResponse = {
  requires_2fa: true;
  temp_token?: string;
  user_email_masked?: string;
};

export type Sub2PublicSettings = {
  registration_enabled: boolean;
  email_verify_enabled: boolean;
  promo_code_enabled: boolean;
  invitation_code_enabled: boolean;
  turnstile_enabled: boolean;
  turnstile_site_key: string;
  login_agreement_enabled?: boolean;
  login_agreement_mode?: "modal" | "checkbox" | string;
  login_agreement_revision?: string;
  login_agreement_documents?: Array<{
    id: string;
    title: string;
    content_md: string;
  }>;
  totp_enabled?: boolean;
  version: string;
};
