import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_SESSION_STORAGE_KEY,
  clearAuthSession,
  loginWithAgentApi,
  normalizeApiBaseUrl,
  persistAuthSession,
  readAuthSession,
  type ControlUiAuthSession,
} from "./control-ui-auth.ts";

const session: ControlUiAuthSession = {
  id: "account-1",
  fullName: "Mocha Tan",
  email: "mocha@example.com",
  workspace: {
    id: "workspace-1",
    name: "Mocha Workspace",
    slug: "mocha-workspace",
    role: "owner",
  },
};

describe("control-ui-auth", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: window.localStorage,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("normalizes API base URLs", () => {
    expect(normalizeApiBaseUrl("http://localhost:4000/")).toBe("http://localhost:4000");
    expect(normalizeApiBaseUrl("  https://api.example.com/base/  ")).toBe(
      "https://api.example.com/base",
    );
    expect(normalizeApiBaseUrl("")).toBe("http://localhost:4000");
  });

  it("persists and reads the auth session", () => {
    persistAuthSession(session);
    expect(readAuthSession()).toEqual(session);
  });

  it("clears broken stored sessions", () => {
    window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "not-json");
    expect(readAuthSession()).toBeNull();
    expect(window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
  });

  it("removes the stored auth session", () => {
    persistAuthSession(session);
    clearAuthSession();
    expect(readAuthSession()).toBeNull();
  });

  it("logs in against the agent api", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { session } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      loginWithAgentApi({ email: "mocha@example.com", password: "super-secret" }),
    ).resolves.toEqual(session);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/api/onboarding/login",
      expect.objectContaining({
        method: "POST",
        headers: { "content-type": "application/json" },
      }),
    );
  });

  it("surfaces API login errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ message: "Invalid email or password" }),
      }),
    );

    await expect(
      loginWithAgentApi({ email: "mocha@example.com", password: "wrong" }),
    ).rejects.toThrow(/invalid email or password/i);
  });
});
