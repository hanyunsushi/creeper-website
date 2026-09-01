import { requestSub2 } from "../sub2/client";
import type {
  Sub2AuthResponse,
  Sub2TwoFactorResponse,
  Sub2User,
} from "../sub2/types";
import type { Sub2Transport } from "./session";

export type LoginInput = {
  email: string;
  password: string;
  turnstile_token?: string;
  remember: boolean;
};

export type LoginFlowResult =
  | {
      kind: "authenticated";
      user: Sub2User;
      tokens: Sub2AuthResponse;
      remember: boolean;
    }
  | {
      kind: "two-factor";
      tempToken: string;
      userEmailMasked?: string;
      remember: boolean;
    };

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
  verify_code?: string;
  turnstile_token?: string;
  promo_code?: string;
  invitation_code?: string;
  aff_code?: string;
  remember?: boolean;
};

export type RegisterFlowResult = {
  user: Sub2User;
  tokens: Sub2AuthResponse;
  remember: boolean;
  usernameSyncPending: boolean;
  requestedUsername: string;
};

const isTwoFactorResponse = (
  response: Sub2AuthResponse | Sub2TwoFactorResponse,
): response is Sub2TwoFactorResponse =>
  "requires_2fa" in response && response.requires_2fa === true;

export async function loginWithSub2(
  input: LoginInput,
  { transport = requestSub2 }: { transport?: Sub2Transport } = {},
): Promise<LoginFlowResult> {
  const response = await transport<Sub2AuthResponse | Sub2TwoFactorResponse>("/auth/login", {
    method: "POST",
    body: {
      email: input.email,
      password: input.password,
      ...(input.turnstile_token ? { turnstile_token: input.turnstile_token } : {}),
    },
  });

  if (isTwoFactorResponse(response)) {
    return {
      kind: "two-factor",
      tempToken: response.temp_token ?? "",
      userEmailMasked: response.user_email_masked,
      remember: input.remember,
    };
  }

  return {
    kind: "authenticated",
    user: response.user,
    tokens: response,
    remember: input.remember,
  };
}

export async function registerWithSub2(
  input: RegisterInput,
  { transport = requestSub2 }: { transport?: Sub2Transport } = {},
): Promise<RegisterFlowResult> {
  const requestedUsername = input.username.trim();
  const response = await transport<Sub2AuthResponse>("/auth/register", {
    method: "POST",
    body: {
      email: input.email,
      password: input.password,
      ...(input.verify_code ? { verify_code: input.verify_code } : {}),
      ...(input.turnstile_token ? { turnstile_token: input.turnstile_token } : {}),
      ...(input.promo_code ? { promo_code: input.promo_code } : {}),
      ...(input.invitation_code ? { invitation_code: input.invitation_code } : {}),
      ...(input.aff_code ? { aff_code: input.aff_code } : {}),
    },
  });

  try {
    const updatedUser = await transport<Sub2User>("/user", {
      method: "PUT",
      token: response.access_token,
      body: { username: requestedUsername },
    });
    return {
      user: updatedUser,
      tokens: response,
      remember: input.remember ?? true,
      usernameSyncPending: false,
      requestedUsername,
    };
  } catch {
    return {
      user: response.user,
      tokens: response,
      remember: input.remember ?? true,
      usernameSyncPending: true,
      requestedUsername,
    };
  }
}

export function toPublicAuthPayload(result: LoginFlowResult) {
  if (result.kind === "two-factor") {
    return {
      authenticated: false as const,
      requires_2fa: true as const,
      user_email_masked: result.userEmailMasked,
    };
  }
  return {
    authenticated: true as const,
    user: result.user,
  };
}
