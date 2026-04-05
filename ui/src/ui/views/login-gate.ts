import { html } from "lit";
import type { AppViewState } from "../app-view-state.ts";

const CHAT_SCORE_LOGO = "/chatscore-logo.png";

export function renderLoginGate(state: AppViewState) {
  const authCta = state.authLoading ? "Signing in…" : "Sign in to ChatScore";
  const reconnectCta = state.connected ? "Connected" : "Open workspace dashboard";
  const workspaceLabel = state.authSession?.workspace?.name ?? "your workspace";
  const signedIn = Boolean(state.authSession);

  return html`
    <div class="login-gate login-gate--chatscore">
      <section class="login-gate__hero">
        <div class="login-gate__hero-copy">
          <div class="login-gate__eyebrow">ChatScore workspace</div>
          <h1>Own the inbox. Route the work. Keep every reply accountable.</h1>
          <p>
            Sign in with your ChatScore account to enter ${workspaceLabel} and continue into the
            OpenClaw operations dashboard.
          </p>
        </div>

        <div class="login-gate__preview">
          <div class="login-gate__preview-badge">Lead routing</div>
          <div class="login-gate__preview-grid">
            <article>
              <span>New inbound</span>
              <strong>WhatsApp • 18 unread</strong>
              <small>Auto-qualified and ready for assignment</small>
            </article>
            <article>
              <span>AI score</span>
              <strong>92 / 100</strong>
              <small>High-intent prospect detected</small>
            </article>
            <article>
              <span>Next best action</span>
              <strong>Reply within 4 min</strong>
              <small>Suggested follow-up drafted and queued</small>
            </article>
          </div>
        </div>
      </section>

      <section class="login-gate__card">
        <div class="login-gate__brand">
          <img class="login-gate__logo" src=${CHAT_SCORE_LOGO} alt="ChatScore" />
          <div>
            <div class="login-gate__title">ChatScore Control Center</div>
            <div class="login-gate__sub">
              Sign in with the Agent API account for this workspace.
            </div>
          </div>
        </div>

        <div class="login-gate__form">
          ${signedIn
            ? html`
                <div class="login-gate__session-pill">
                  <strong>${state.authSession?.fullName}</strong>
                  <span>${state.authSession?.email}</span>
                  ${state.authSession?.workspace
                    ? html`<small
                        >${state.authSession.workspace.name} ·
                        ${state.authSession.workspace.role}</small
                      >`
                    : ""}
                </div>
                <button class="btn primary login-gate__connect" @click=${() => state.connect()}>
                  ${reconnectCta}
                </button>
                <button class="btn login-gate__secondary" @click=${() => state.signOut()}>
                  Sign out
                </button>
              `
            : html`
                <label class="field">
                  <span>Email</span>
                  <input
                    type="email"
                    autocomplete="username"
                    .value=${state.authEmail}
                    @input=${(e: Event) => {
                      state.authEmail = (e.target as HTMLInputElement).value;
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === "Enter") {
                        void state.signIn();
                      }
                    }}
                    placeholder="you@company.com"
                  />
                </label>

                <label class="field">
                  <span>Password</span>
                  <input
                    type="password"
                    autocomplete="current-password"
                    .value=${state.authPassword}
                    @input=${(e: Event) => {
                      state.authPassword = (e.target as HTMLInputElement).value;
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === "Enter") {
                        void state.signIn();
                      }
                    }}
                    placeholder="Enter your ChatScore password"
                  />
                </label>

                <button
                  class="btn primary login-gate__connect"
                  ?disabled=${state.authLoading}
                  @click=${() => void state.signIn()}
                >
                  ${authCta}
                </button>
              `}
        </div>

        ${state.authError
          ? html`<div class="callout danger login-gate__callout">
              <div>${state.authError}</div>
            </div>`
          : ""}
        ${state.lastError
          ? html`<div class="callout danger login-gate__callout">
              <div>${state.lastError}</div>
            </div>`
          : ""}

        <button
          type="button"
          class="login-gate__advanced-toggle"
          @click=${() => {
            state.loginAdvancedOpen = !state.loginAdvancedOpen;
          }}
        >
          ${state.loginAdvancedOpen ? "Hide" : "Show"} advanced gateway settings
        </button>

        ${state.loginAdvancedOpen
          ? html`
              <div class="login-gate__advanced">
                <label class="field">
                  <span>Gateway URL</span>
                  <input
                    .value=${state.settings.gatewayUrl}
                    @input=${(e: Event) => {
                      const v = (e.target as HTMLInputElement).value;
                      state.applySettings({ ...state.settings, gatewayUrl: v });
                    }}
                    placeholder="ws://127.0.0.1:18789"
                  />
                </label>
                <label class="field">
                  <span>Gateway password (optional)</span>
                  <input
                    type=${state.loginShowGatewayPassword ? "text" : "password"}
                    autocomplete="off"
                    spellcheck="false"
                    .value=${state.password}
                    @input=${(e: Event) => {
                      state.password = (e.target as HTMLInputElement).value;
                    }}
                    placeholder="Only needed when gateway password auth is enabled"
                  />
                </label>
              </div>
            `
          : ""}
      </section>
    </div>
  `;
}
