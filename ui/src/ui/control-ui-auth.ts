import { getSafeLocalStorage } from "../local-storage.ts";

const AUTH_SESSION_STORAGE_KEY = "chatscore-control-ui-session";
const DEFAULT_API_BASE_URL = "http://localhost:4000";

type AuthWorkspace = {
  id: string;
  name: string;
  slug: string;
  role: string;
};

export type ControlUiAuthSession = {
  id: string;
  fullName: string;
  email: string;
  createdAt?: string;
  workspace: AuthWorkspace | null;
};

function normalizeApiBaseUrl(raw?: string): string {
  const value = raw?.trim();
  return value && value.length > 0 ? value.replace(/\/$/, "") : DEFAULT_API_BASE_URL;
}

export function getControlUiApiBaseUrl(): string {
  const viteMeta = import.meta as ImportMeta & { env?: Record<string, string | undefined> };
  return normalizeApiBaseUrl(viteMeta.env?.VITE_API_BASE_URL);
}

export function readAuthSession(): ControlUiAuthSession | null {
  const storage = getSafeLocalStorage();
  const raw = storage?.getItem(AUTH_SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ControlUiAuthSession;
  } catch {
    storage?.removeItem(AUTH_SESSION_STORAGE_KEY);
    return null;
  }
}

export function persistAuthSession(session: ControlUiAuthSession) {
  getSafeLocalStorage()?.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  getSafeLocalStorage()?.removeItem(AUTH_SESSION_STORAGE_KEY);
}

export async function loginWithAgentApi(payload: {
  email: string;
  password: string;
}): Promise<ControlUiAuthSession> {
  const response = await fetch(`${getControlUiApiBaseUrl()}/api/onboarding/login`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  type LoginResponse = { data?: { session?: ControlUiAuthSession }; message?: string };
  let body: LoginResponse = {};
  try {
    body = (await response.json()) as LoginResponse;
  } catch {
    body = {};
  }

  if (!response.ok) {
    throw new Error(body.message || "Unable to sign in right now");
  }

  const session = body.data?.session;
  if (!session) {
    throw new Error("Agent API login did not return a session");
  }

  return session;
}

export { AUTH_SESSION_STORAGE_KEY, DEFAULT_API_BASE_URL, normalizeApiBaseUrl };
