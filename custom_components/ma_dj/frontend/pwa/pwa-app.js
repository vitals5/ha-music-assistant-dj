/**
 * Standalone PWA shell for Music Assistant DJ Desk (Host OAuth2 + WebSocket adapter)
 * and isolated mobile-first Guest Mode router (/guest).
 * Works both on the official hosted domain (https://ma-dj.vs-net.uk/)
 * and on the same-origin Home Assistant fallback (/ma-dj-app/).
 */

export const OAUTH_TOKEN_KEY = "ma_dj_ha_oauth_v1";
export const OAUTH_STATE_KEY = "ma_dj_ha_oauth_state_v1";
export const OAUTH_TARGET_URL_KEY = "ma_dj_ha_oauth_target_v1";
export const PWA_LANG_KEY = "ma_dj_pwa_lang_v1";
export const PWA_APP_PATH = "/ma-dj-app";
export const PWA_OAUTH_TOKEN_PATH = "/ma-dj-app/oauth/token";
export const OFFICIAL_PWA_BASE_URL = "https://ma-dj.vs-net.uk/";
export const HOSTED_PWA_ORIGINS = [
  "https://ma-dj.vs-net.uk",
  "https://vitals5.github.io",
];

const STATE_TTL_MS = 10 * 60 * 1000;
const DEFAULT_TOKEN_BUFFER_MS = 60_000;

export class HAOAuthExpiredError extends Error {
  constructor(message = "Home Assistant session expired. Please sign in again.") {
    super(message);
    this.name = "HAOAuthExpiredError";
  }
}

export class HAWebSocketError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "HAWebSocketError";
    this.code = code;
  }
}

const inFlightRefreshes = new Map();

function safeLocalStorage() {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function safeSessionStorage() {
  try {
    return typeof sessionStorage !== "undefined" ? sessionStorage : null;
  } catch {
    return null;
  }
}

export function normalizeOrigin(origin) {
  const raw =
    origin !== undefined
      ? origin
      : typeof window !== "undefined"
        ? window.location.origin
        : "";
  return String(raw).trim().replace(/\/+$/, "");
}

export function isSameOriginHAPwa(pathname) {
  const path =
    pathname !== undefined
      ? pathname
      : typeof window !== "undefined"
        ? window.location.pathname
        : "";
  return path === PWA_APP_PATH || path.startsWith(`${PWA_APP_PATH}/`);
}

export function isGuestRoute(pathname) {
  const path =
    pathname !== undefined
      ? pathname
      : typeof window !== "undefined"
        ? window.location.pathname
        : "";
  return (
    path === "/guest" ||
    path === "/guest/" ||
    path === "/guest.html" ||
    path === `${PWA_APP_PATH}/guest` ||
    path === `${PWA_APP_PATH}/guest/`
  );
}

export function isHostedPwaOrigin(origin) {
  const norm = normalizeOrigin(origin).toLowerCase();
  return HOSTED_PWA_ORIGINS.includes(norm);
}

export function isValidHaOAuthUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return Boolean(parsed.hostname);
    if (parsed.protocol === "http:") {
      return (
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1" ||
        parsed.hostname === "[::1]"
      );
    }
    return false;
  } catch {
    return false;
  }
}

export function extractHaUrlParam(search) {
  const raw = new URLSearchParams(search || "").get("ha");
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!isValidHaOAuthUrl(trimmed)) return null;
  try {
    return normalizeOrigin(new URL(trimmed).origin);
  } catch {
    return null;
  }
}

export function loadStoredOAuthTargetUrl() {
  const raw = safeLocalStorage()?.getItem(OAUTH_TARGET_URL_KEY);
  if (!raw) return "";
  return isValidHaOAuthUrl(raw) ? normalizeOrigin(raw) : "";
}

export function saveStoredOAuthTargetUrl(baseUrl) {
  const norm = normalizeOrigin(baseUrl);
  if (!norm || !isValidHaOAuthUrl(norm)) return;
  safeLocalStorage()?.setItem(OAUTH_TARGET_URL_KEY, norm);
}

export function buildHostedPwaLaunchUrl(
  haBaseUrl,
  hostedBaseUrl = OFFICIAL_PWA_BASE_URL,
) {
  const cleanHost = hostedBaseUrl.endsWith("/") ? hostedBaseUrl : `${hostedBaseUrl}/`;
  const cleanHa = normalizeOrigin(haBaseUrl);
  return cleanHa ? `${cleanHost}?ha=${encodeURIComponent(cleanHa)}` : cleanHost;
}

export function getOAuthClientId(origin) {
  return `${normalizeOrigin(origin)}/`;
}

export function getOAuthRedirectUri(origin, pathname) {
  const base = normalizeOrigin(origin);
  const effectivePath =
    pathname !== undefined
      ? pathname
      : origin !== undefined
        ? PWA_APP_PATH
        : typeof window !== "undefined"
          ? window.location.pathname
          : PWA_APP_PATH;
  if (effectivePath === PWA_APP_PATH || effectivePath.startsWith(`${PWA_APP_PATH}/`)) {
    return `${base}${PWA_APP_PATH}/`;
  }
  return `${base}/`;
}

export function loadStoredOAuthTokens(expectedOrigin) {
  const raw = safeLocalStorage()?.getItem(OAUTH_TOKEN_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.baseUrl !== "string" ||
      typeof parsed?.clientId !== "string" ||
      typeof parsed?.accessToken !== "string" ||
      typeof parsed?.refreshToken !== "string" ||
      typeof parsed?.expiresAtMs !== "number" ||
      !parsed.accessToken ||
      !parsed.refreshToken
    ) {
      return null;
    }
    const baseUrl = normalizeOrigin(parsed.baseUrl);
    if (expectedOrigin && baseUrl !== normalizeOrigin(expectedOrigin)) {
      return null;
    }
    return {
      baseUrl,
      clientId: parsed.clientId,
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAtMs: parsed.expiresAtMs,
    };
  } catch {
    return null;
  }
}

export function saveStoredOAuthTokens(tokens) {
  safeLocalStorage()?.setItem(OAUTH_TOKEN_KEY, JSON.stringify(tokens));
}

export function clearStoredOAuthTokens() {
  safeLocalStorage()?.removeItem(OAUTH_TOKEN_KEY);
}

export function isTokenExpiringSoon(
  tokens,
  nowMs = Date.now(),
  bufferMs = DEFAULT_TOKEN_BUFFER_MS,
) {
  return nowMs + bufferMs >= tokens.expiresAtMs;
}

function generateRandomState() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function createAndStoreOAuthState(haBaseUrl) {
  const state = generateRandomState();
  const cleanHa = haBaseUrl ? normalizeOrigin(haBaseUrl) : undefined;
  const payload = JSON.stringify({
    state,
    createdAtMs: Date.now(),
    ...(cleanHa ? { haBaseUrl: cleanHa } : {}),
  });
  safeSessionStorage()?.setItem(OAUTH_STATE_KEY, payload);
  safeLocalStorage()?.setItem(OAUTH_STATE_KEY, payload);
  return state;
}

function readStoredState(storage) {
  const raw = storage?.getItem(OAUTH_STATE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.state === "string" && typeof parsed?.createdAtMs === "number") {
      return {
        state: parsed.state,
        createdAtMs: parsed.createdAtMs,
        ...(typeof parsed.haBaseUrl === "string" ? { haBaseUrl: parsed.haBaseUrl } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function verifyAndConsumeOAuthStateWithContext(receivedState, nowMs = Date.now()) {
  const sess = readStoredState(safeSessionStorage());
  const local = readStoredState(safeLocalStorage());
  safeSessionStorage()?.removeItem(OAUTH_STATE_KEY);
  safeLocalStorage()?.removeItem(OAUTH_STATE_KEY);

  const stored = sess ?? local;
  if (!stored) return { valid: false, haBaseUrl: null };
  if (nowMs - stored.createdAtMs > STATE_TTL_MS) {
    return { valid: false, haBaseUrl: null };
  }
  const valid = Boolean(receivedState && receivedState === stored.state);
  return {
    valid,
    haBaseUrl: valid && stored.haBaseUrl ? normalizeOrigin(stored.haBaseUrl) : null,
  };
}

export function buildOAuthAuthorizeUrl(haBaseUrl, state, clientOrigin, clientPathname) {
  const haBase = normalizeOrigin(haBaseUrl);
  const effOrigin = clientOrigin ? normalizeOrigin(clientOrigin) : haBase;
  const clientId = getOAuthClientId(effOrigin);
  const redirectUri = getOAuthRedirectUri(
    effOrigin,
    clientOrigin ? (clientPathname ?? "/") : PWA_APP_PATH,
  );
  return (
    `${haBase}/auth/authorize` +
    `?response_type=code` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&state=${encodeURIComponent(state)}`
  );
}

export function resolveTokenEndpoints(haBaseUrl, clientOrigin) {
  const haBase = normalizeOrigin(haBaseUrl);
  const appOrigin = clientOrigin ? normalizeOrigin(clientOrigin) : "";
  if (!appOrigin || haBase === appOrigin) {
    return [`${haBase}/auth/token`];
  }
  return [`${haBase}${PWA_OAUTH_TOKEN_PATH}`, `${haBase}/auth/token`];
}

async function postTokenWithFallback(endpoints, body, fetchImpl) {
  let lastResp = null;
  for (let i = 0; i < endpoints.length; i += 1) {
    const resp = await fetchImpl(endpoints[i], {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    lastResp = resp;
    if (resp.status !== 404 || i === endpoints.length - 1) {
      return resp;
    }
  }
  return lastResp;
}

export function extractOAuthCallbackParams(search) {
  const params = new URLSearchParams(search || "");
  return {
    code: params.get("code"),
    state: params.get("state"),
    error: params.get("error"),
  };
}

export async function exchangeOAuthCode(options) {
  const baseUrl = normalizeOrigin(options.origin);
  const clientOrigin = options.clientOrigin ? normalizeOrigin(options.clientOrigin) : baseUrl;
  const clientId = getOAuthClientId(clientOrigin);
  const fetchImpl = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: options.code,
    client_id: clientId,
  });

  const endpoints = resolveTokenEndpoints(baseUrl, options.clientOrigin);
  const response = await postTokenWithFallback(endpoints, body, fetchImpl);
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      text
        ? `OAuth token exchange failed (HTTP ${response.status}): ${text.slice(0, 160)}`
        : `OAuth token exchange failed (HTTP ${response.status})`,
    );
  }
  const data = await response.json();
  if (!data?.access_token || !data?.refresh_token) {
    throw new Error("Home Assistant did not return valid OAuth tokens.");
  }
  const expiresInSec =
    typeof data.expires_in === "number" && data.expires_in > 0 ? data.expires_in : 1800;
  const tokens = {
    baseUrl,
    clientId,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAtMs: Date.now() + expiresInSec * 1000,
  };
  saveStoredOAuthTokens(tokens);
  return tokens;
}

export async function refreshOAuthTokens(options) {
  const key = options.tokens.refreshToken;
  const existing = inFlightRefreshes.get(key);
  if (existing) return existing;

  const fetchImpl = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
  const run = (async () => {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: options.tokens.refreshToken,
      client_id: options.tokens.clientId,
    });
    const endpoints = resolveTokenEndpoints(
      options.tokens.baseUrl,
      options.clientOrigin ?? options.tokens.clientId,
    );
    const response = await postTokenWithFallback(endpoints, body, fetchImpl);
    if (response.status === 400 || response.status === 401) {
      clearStoredOAuthTokens();
      throw new HAOAuthExpiredError();
    }
    if (!response.ok) {
      throw new Error(`OAuth token refresh failed (HTTP ${response.status})`);
    }
    const data = await response.json();
    if (!data?.access_token) {
      clearStoredOAuthTokens();
      throw new HAOAuthExpiredError();
    }
    const expiresInSec =
      typeof data.expires_in === "number" && data.expires_in > 0 ? data.expires_in : 1800;
    const next = {
      ...options.tokens,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || options.tokens.refreshToken,
      expiresAtMs: Date.now() + expiresInSec * 1000,
    };
    saveStoredOAuthTokens(next);
    return next;
  })().finally(() => {
    inFlightRefreshes.delete(key);
  });

  inFlightRefreshes.set(key, run);
  return run;
}

export async function getValidOAuthAccessToken(options) {
  const stored = loadStoredOAuthTokens(options.origin);
  if (!stored) {
    throw new HAOAuthExpiredError();
  }
  if (!options.forceRefresh && !isTokenExpiringSoon(stored)) {
    return stored.accessToken;
  }
  const refreshed = await refreshOAuthTokens({
    tokens: stored,
    clientOrigin: options.clientOrigin,
    fetchFn: options.fetchFn,
  });
  return refreshed.accessToken;
}

export async function revokeOAuthTokens(options) {
  const fetchImpl = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
  try {
    if (options.tokens?.refreshToken) {
      const body = new URLSearchParams({
        action: "revoke",
        token: options.tokens.refreshToken,
      });
      const endpoints = resolveTokenEndpoints(
        options.tokens.baseUrl,
        options.clientOrigin ?? options.tokens.clientId,
      );
      await postTokenWithFallback(endpoints, body, fetchImpl).catch(() => undefined);
    }
  } finally {
    clearStoredOAuthTokens();
  }
}

export function httpUrlToWsUrl(baseUrl) {
  const clean = String(baseUrl || "").trim().replace(/\/+$/, "");
  if (clean.startsWith("https://")) {
    return `wss://${clean.slice("https://".length)}/api/websocket`;
  }
  if (clean.startsWith("http://")) {
    return `ws://${clean.slice("http://".length)}/api/websocket`;
  }
  return `wss://${clean}/api/websocket`;
}

export class HAWebSocketClient {
  constructor(options) {
    this.baseUrl = options.baseUrl;
    this.accessToken = options.accessToken || "";
    this.getAccessToken = options.getAccessToken;
    this.createWebSocket = options.createWebSocket ?? ((url) => new WebSocket(url));
    this.timeoutMs = options.timeoutMs ?? 15_000;
    this.pingIntervalMs = options.pingIntervalMs ?? 25_000;
    this.initialReconnectMs = options.initialReconnectMs ?? 1000;
    this.maxReconnectMs = options.maxReconnectMs ?? 15_000;
    this.ws = null;
    this.connectPromise = null;
    this.nextId = 1;
    this.nextSubKey = 1;
    this.pending = new Map();
    this.eventListeners = new Map();
    this.activeSubscriptions = new Map();
    this._closedByUser = false;
    this._reconnectTimer = null;
    this._reconnectDelayMs = this.initialReconnectMs;
    this._pingTimer = null;
  }

  _clearTimers() {
    if (this._reconnectTimer !== null) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    if (this._pingTimer !== null) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
  }

  _startHeartbeat() {
    if (this._pingTimer !== null) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
    if (this.pingIntervalMs <= 0) return;
    this._pingTimer = setInterval(() => {
      if (this._closedByUser || !this.ws || this.ws.readyState !== 1) return;
      const socket = this.ws;
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        try {
          socket.close();
        } catch {
          // ignore
        }
      }, 10_000);
      this.pending.set(id, {
        resolve: () => undefined,
        reject: () => undefined,
        timer,
      });
      try {
        socket.send(JSON.stringify({ id, type: "ping" }));
      } catch {
        clearTimeout(timer);
        this.pending.delete(id);
      }
    }, this.pingIntervalMs);
  }

  _scheduleReconnect() {
    if (this._closedByUser || this.activeSubscriptions.size === 0) return;
    if (this._reconnectTimer !== null) return;
    const delay = this._reconnectDelayMs;
    this._reconnectDelayMs = Math.min(this._reconnectDelayMs * 2, this.maxReconnectMs);
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null;
      if (this._closedByUser || this.activeSubscriptions.size === 0) return;
      void this.ensureConnected().catch(() => {
        this._scheduleReconnect();
      });
    }, delay);
  }

  reconnectNow() {
    if (this._closedByUser || this.activeSubscriptions.size === 0) return;
    if (this._reconnectTimer !== null) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    this._reconnectDelayMs = this.initialReconnectMs;
    if (this.ws && this.ws.readyState === 1) return;
    void this.ensureConnected().catch(() => {
      this._scheduleReconnect();
    });
  }

  _resubscribeAll() {
    const socket = this.ws;
    if (!socket || socket.readyState !== 1) return;
    for (const [subKey, entry] of this.activeSubscriptions.entries()) {
      const id = this.nextId++;
      entry.currentId = id;
      this.eventListeners.set(id, entry.callback);
      const timer = setTimeout(() => {
        this.pending.delete(id);
      }, this.timeoutMs);
      this.pending.set(id, {
        resolve: () => undefined,
        reject: () => {
          this.eventListeners.delete(id);
        },
        timer,
      });
      try {
        socket.send(JSON.stringify({ id, ...entry.message }));
      } catch {
        clearTimeout(timer);
        this.pending.delete(id);
        this.eventListeners.delete(id);
        if (this.activeSubscriptions.get(subKey) === entry) {
          entry.currentId = null;
        }
      }
    }
  }

  _cleanupSocket(err) {
    if (this._pingTimer !== null) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
    const failure = err ?? new HAWebSocketError("ws_closed", "WebSocket disconnected");
    for (const [, req] of this.pending) {
      clearTimeout(req.timer);
      req.reject(failure);
    }
    this.pending.clear();
    this.eventListeners.clear();
    this.ws = null;
    this.connectPromise = null;
  }

  async ensureConnected() {
    if (this.ws && this.ws.readyState === 1) return;
    try {
      await this._connectOnce(false);
    } catch (err) {
      if (
        err instanceof HAWebSocketError &&
        err.code === "auth_invalid" &&
        this.getAccessToken
      ) {
        await this._connectOnce(true);
        return;
      }
      throw err;
    }
  }

  async _connectOnce(forceRefreshToken) {
    if (this.ws && this.ws.readyState === 1) return;
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = new Promise((resolve, reject) => {
      const wsUrl = httpUrlToWsUrl(this.baseUrl);
      let settled = false;
      let socket;
      try {
        socket = this.createWebSocket(wsUrl);
      } catch (err) {
        this.connectPromise = null;
        reject(
          new HAWebSocketError(
            "ws_init_failed",
            err instanceof Error ? err.message : "Failed to initialize WebSocket",
          ),
        );
        return;
      }

      const authTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            socket.close();
          } catch {
            // ignore
          }
          const failure = new HAWebSocketError("ws_timeout", "WebSocket connection timed out");
          this._cleanupSocket(failure);
          reject(failure);
        }
      }, this.timeoutMs);

      socket.onmessage = (event) => {
        let msg;
        try {
          msg = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (msg.type === "auth_required") {
          void (async () => {
            try {
              const token = this.getAccessToken
                ? await this.getAccessToken(forceRefreshToken)
                : this.accessToken;
              if (token) this.accessToken = token;
              socket.send(JSON.stringify({ type: "auth", access_token: token }));
            } catch (err) {
              clearTimeout(authTimer);
              settled = true;
              const failure =
                err instanceof HAOAuthExpiredError
                  ? err
                  : new HAWebSocketError(
                      "auth_invalid",
                      err instanceof Error ? err.message : "Authentication failed",
                    );
              this._cleanupSocket(failure);
              try {
                socket.close();
              } catch {
                // ignore
              }
              reject(failure);
            }
          })();
          return;
        }
        if (msg.type === "auth_ok") {
          clearTimeout(authTimer);
          this.ws = socket;
          settled = true;
          this._reconnectDelayMs = this.initialReconnectMs;
          this._startHeartbeat();
          this._resubscribeAll();
          resolve();
          return;
        }
        if (msg.type === "auth_invalid") {
          clearTimeout(authTimer);
          settled = true;
          const err = new HAWebSocketError(
            "auth_invalid",
            msg.message ?? "WebSocket authentication failed",
          );
          try {
            socket.close();
          } catch {
            // ignore
          }
          this._cleanupSocket(err);
          reject(err);
          return;
        }
        if (msg.type === "event" && typeof msg.id === "number") {
          const listener = this.eventListeners.get(msg.id);
          if (listener) {
            try {
              listener(msg.event);
            } catch {
              // ignore listener errors
            }
          }
          return;
        }
        if (typeof msg.id === "number") {
          const req = this.pending.get(msg.id);
          if (!req) return;
          this.pending.delete(msg.id);
          clearTimeout(req.timer);
          if (msg.success) {
            req.resolve(msg.result);
          } else {
            req.reject(
              new HAWebSocketError(
                msg.error?.code ?? "ws_command_failed",
                msg.error?.message ?? "WebSocket command failed",
              ),
            );
          }
        }
      };

      socket.onerror = () => {
        if (!settled) {
          clearTimeout(authTimer);
          settled = true;
          const err = new HAWebSocketError("ws_error", "WebSocket connection failed");
          this._cleanupSocket(err);
          reject(err);
        }
      };

      socket.onclose = () => {
        clearTimeout(authTimer);
        const err = new HAWebSocketError("ws_closed", "WebSocket connection closed");
        const wasOpen = Boolean(this.ws === socket);
        if (!settled) {
          settled = true;
          this._cleanupSocket(err);
          reject(err);
        } else {
          this._cleanupSocket(err);
        }
        if (wasOpen && !this._closedByUser) {
          this._scheduleReconnect();
        }
      };
    });

    return this.connectPromise;
  }

  async sendCommand(payload) {
    await this.ensureConnected();
    const socket = this.ws;
    if (!socket || socket.readyState !== 1) {
      throw new HAWebSocketError("ws_not_ready", "WebSocket is not ready");
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new HAWebSocketError("ws_timeout", "WebSocket request timed out"));
      }, this.timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, ...payload }));
    });
  }

  async subscribeMessage(callback, message) {
    const subKey = this.nextSubKey++;
    const entry = { callback, message, currentId: null };
    this.activeSubscriptions.set(subKey, entry);
    await this.ensureConnected();
    // _resubscribeAll() already sent this subscription during auth_ok if we just connected.
    if (entry.currentId === null) {
      const socket = this.ws;
      if (!socket || socket.readyState !== 1) {
        this.activeSubscriptions.delete(subKey);
        throw new HAWebSocketError("ws_not_ready", "WebSocket is not ready");
      }
      const id = this.nextId++;
      entry.currentId = id;
      this.eventListeners.set(id, callback);
      try {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            this.pending.delete(id);
            reject(new HAWebSocketError("ws_timeout", "WebSocket subscribe timed out"));
          }, this.timeoutMs);
          this.pending.set(id, { resolve, reject, timer });
          socket.send(JSON.stringify({ id, ...message }));
        });
      } catch (err) {
        this.eventListeners.delete(id);
        this.activeSubscriptions.delete(subKey);
        throw err;
      }
    }
    return () => {
      const active = this.activeSubscriptions.get(subKey);
      this.activeSubscriptions.delete(subKey);
      if (active?.currentId !== null && active?.currentId !== undefined) {
        const subId = active.currentId;
        this.eventListeners.delete(subId);
        if (this.ws && this.ws.readyState === 1) {
          this.sendCommand({ type: "unsubscribe_events", subscription: subId }).catch(() => undefined);
        }
      }
    };
  }

  close() {
    this._closedByUser = true;
    this._clearTimers();
    this.activeSubscriptions.clear();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
    }
    this._cleanupSocket();
  }
}

const AUTH_I18N = {
  en: {
    subtitle: "Sign in with Home Assistant",
    desc: "Use your regular Home Assistant account (including 2FA / passkeys). No manual access tokens or CORS setup required.",
    haUrlLabel: "Home Assistant URL (HTTPS)",
    haUrlPlaceholder: "https://ha.example.com",
    haUrlHint: "Your Home Assistant address (e.g. Nabu Casa, Cloudflare Tunnel, or reverse proxy).",
    signInBtn: "Sign in with Home Assistant",
    signingIn: "Completing sign-in…",
    invalidUrl: "Please enter a valid https:// URL for your Home Assistant instance.",
    sessionExpired: "Your Home Assistant session expired. Please sign in again.",
    stateMismatch: "Sign-in security verification failed. Please try again.",
    oauthDenied: "Home Assistant sign-in was cancelled or denied ({error}).",
    exchangeFailed: "Failed to sign in with Home Assistant.",
    installBtn: "Install app",
    installIosHint: "On iPhone / iPad, tap Share in Safari and choose “Add to Home Screen”.",
    installGenericHint: "Use the install icon in your browser’s address bar (Edge / Chrome) to install DJ Desk as an app.",
    coexistHint: "Home Assistant already installed as a PWA? Use the browser menu (Edge: ⋯ → Apps → Install; Chrome: ⋮ → Install page as app).",
  },
  de: {
    subtitle: "Mit Home Assistant anmelden",
    desc: "Nutze dein reguläres Home-Assistant-Konto (inkl. 2FA/Passkey). Keine manuellen Tokens oder CORS-Einstellungen nötig.",
    haUrlLabel: "Home-Assistant-URL (HTTPS)",
    haUrlPlaceholder: "https://ha.beispiel.de",
    haUrlHint: "Deine Home-Assistant-Adresse (z. B. Nabu Casa, Cloudflare Tunnel oder Reverse Proxy).",
    signInBtn: "Mit Home Assistant anmelden",
    signingIn: "Anmeldung wird abgeschlossen…",
    invalidUrl: "Bitte eine gültige https://-URL zu deiner Home-Assistant-Instanz eingeben.",
    sessionExpired: "Deine Home-Assistant-Sitzung ist abgelaufen. Bitte melde dich erneut an.",
    stateMismatch: "Sicherheitsprüfung fehlgeschlagen. Bitte erneut versuchen.",
    oauthDenied: "Anmeldung in Home Assistant abgebrochen oder verweigert ({error}).",
    exchangeFailed: "Anmeldung bei Home Assistant fehlgeschlagen.",
    installBtn: "App installieren",
    installIosHint: "Auf iPhone / iPad in Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.",
    installGenericHint: "Nutze das Installieren-Icon in der Adressleiste (Edge / Chrome), um DJ Desk als App zu installieren.",
    coexistHint: "Home Assistant bereits als PWA installiert? Nutze das Browser-Menü (Edge: ⋯ → Apps → Installieren; Chrome: ⋮ → Seite als App installieren).",
  },
};

function detectUiLang() {
  const saved = safeLocalStorage()?.getItem(PWA_LANG_KEY);
  if (saved && AUTH_I18N[saved]) return saved;
  const raw = (typeof navigator !== "undefined" ? navigator.language : "en").toLowerCase();
  return raw.startsWith("de") ? "de" : "en";
}

function detectStandalone() {
  if (typeof window === "undefined") return false;
  const check = (query) =>
    typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  return Boolean(
    check("(display-mode: standalone)") ||
      check("(display-mode: fullscreen)") ||
      check("(display-mode: window-controls-overlay)") ||
      window.navigator?.standalone === true,
  );
}

function detectIos() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveAssetBaseUrl() {
  if (isSameOriginHAPwa()) {
    return `${PWA_APP_PATH}/`;
  }
  return "/";
}

function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  let isTopLevel = false;
  try {
    isTopLevel = window.top === window.self;
  } catch {
    isTopLevel = false;
  }
  if (!isTopLevel) return;

  const base = resolveAssetBaseUrl();
  const swUrl = `${base}sw.js`;
  const doRegister = () => {
    navigator.serviceWorker.register(swUrl, { scope: base }).catch(() => undefined);
  };
  if (document.readyState === "complete") {
    doRegister();
  } else {
    window.addEventListener("load", doRegister, { once: true });
  }
}

async function bootstrapGuestMode(root) {
  const base = resolveAssetBaseUrl();
  await import(`${base}ma-dj-guest.js`);
  root.innerHTML = "";
  const el = document.createElement("ma-dj-guest-app");
  el.setAttribute("data-same-origin", isSameOriginHAPwa() ? "true" : "false");
  root.appendChild(el);
}

function bootstrapHostPwa(root) {
  registerServiceWorker();

  const sameOriginPwa = isSameOriginHAPwa();
  const hostedPwa = !sameOriginPwa && isHostedPwaOrigin();
  const isIos = detectIos();
  let isStandalone = detectStandalone() || Boolean(window.__maDjAppInstalled);
  let uiLang = detectUiLang();
  let deferredPrompt = window.__maDjDeferredInstallPrompt || null;
  let oauthStatus = "unauthenticated";
  let oauthError = "";
  let haBaseUrl = sameOriginPwa ? normalizeOrigin(window.location.origin) : "";
  let wsClient = null;
  let activePanel = null;

  const onHostWake = () => {
    if (typeof document !== "undefined" && document.hidden) return;
    wsClient?.reconnectNow?.();
  };
  window.addEventListener("online", onHostWake);
  document.addEventListener("visibilitychange", onHostWake);

  const tr = (key, params) => {
    const dict = AUTH_I18N[uiLang] || AUTH_I18N.en;
    let text = dict[key] ?? AUTH_I18N.en[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(`{${k}}`, v);
      }
    }
    return text;
  };

  if (hostedPwa) {
    const callbackCheck = extractOAuthCallbackParams(window.location.search);
    const haParam =
      !callbackCheck.code && !callbackCheck.error
        ? extractHaUrlParam(window.location.search)
        : null;
    if (haParam) {
      saveStoredOAuthTargetUrl(haParam);
      haBaseUrl = haParam;
      try {
        const clean = new URL(window.location.href);
        clean.searchParams.delete("ha");
        window.history.replaceState({}, "", clean.pathname + (clean.search || "") + (clean.hash || ""));
      } catch {
        // ignore URL cleanup error
      }
    } else {
      haBaseUrl = loadStoredOAuthTokens()?.baseUrl || loadStoredOAuthTargetUrl() || "";
    }
  }

  const promptInstall = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    window.__maDjDeferredInstallPrompt = null;
    if (choice.outcome === "accepted") {
      window.__maDjAppInstalled = true;
      isStandalone = true;
      updateInstallState();
      return true;
    }
    updateInstallState();
    return false;
  };

  const cleanupConnection = () => {
    if (wsClient) {
      wsClient.close();
      wsClient = null;
    }
    activePanel = null;
  };

  const handleLogout = async () => {
    const tokens = haBaseUrl
      ? loadStoredOAuthTokens(haBaseUrl)
      : loadStoredOAuthTokens();
    await revokeOAuthTokens({
      tokens,
      clientOrigin: window.location.origin,
    });
    cleanupConnection();
    oauthStatus = "unauthenticated";
    oauthError = "";
    renderSignIn();
  };

  const buildPwaContext = () => ({
    mode: sameOriginPwa ? "same_origin" : "hosted",
    haBaseUrl,
    isStandalone,
    isIos,
    canPromptInstall: Boolean(deferredPrompt) && !isStandalone,
    promptInstall,
    logoutOAuth: handleLogout,
  });

  const updateInstallState = () => {
    if (activePanel) {
      activePanel.pwaContext = buildPwaContext();
    } else if (oauthStatus !== "authenticated") {
      renderSignIn();
    }
  };

  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredPrompt = ev;
    window.__maDjDeferredInstallPrompt = ev;
    updateInstallState();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    window.__maDjDeferredInstallPrompt = null;
    window.__maDjAppInstalled = true;
    isStandalone = true;
    updateInstallState();
  });

  const standaloneMq =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(display-mode: standalone)")
      : null;
  standaloneMq?.addEventListener?.("change", () => {
    isStandalone = detectStandalone() || Boolean(window.__maDjAppInstalled);
    updateInstallState();
  });

  const startLogin = (targetOverride) => {
    const target = sameOriginPwa
      ? normalizeOrigin(window.location.origin)
      : normalizeOrigin(targetOverride ?? haBaseUrl);
    if (!isValidHaOAuthUrl(target)) {
      oauthError = tr("invalidUrl");
      renderSignIn();
      return;
    }
    saveStoredOAuthTargetUrl(target);
    haBaseUrl = target;
    oauthError = "";
    const state = createAndStoreOAuthState(target);
    window.location.assign(
      buildOAuthAuthorizeUrl(target, state, window.location.origin, window.location.pathname),
    );
  };

  const renderSignIn = () => {
    const isAuthenticating = oauthStatus === "authenticating";
    const canPromptInstall = Boolean(deferredPrompt) && !isStandalone;
    const base = resolveAssetBaseUrl();
    root.innerHTML = `
      <div class="dj-auth-shell">
        <div class="dj-auth-card">
          <div class="dj-auth-head">
            <div class="dj-auth-brand">
              <img src="${base}favicon.svg" alt="DJ Desk" />
              <div>
                <h1>DJ Desk</h1>
                <p>${escapeHtml(tr("subtitle"))}</p>
              </div>
            </div>
            <select id="dj-auth-lang" class="dj-lang-select" aria-label="Language">
              <option value="en" ${uiLang === "en" ? "selected" : ""}>EN</option>
              <option value="de" ${uiLang === "de" ? "selected" : ""}>DE</option>
            </select>
          </div>
          <p class="dj-auth-desc">${escapeHtml(tr("desc"))}</p>
          <form id="dj-auth-form" class="dj-auth-form">
            ${
              hostedPwa
                ? `
              <div>
                <label class="dj-auth-label" for="dj-ha-url">${escapeHtml(tr("haUrlLabel"))}</label>
                <input
                  id="dj-ha-url"
                  class="dj-auth-input"
                  type="url"
                  required
                  value="${escapeHtml(haBaseUrl)}"
                  placeholder="${escapeHtml(tr("haUrlPlaceholder"))}"
                  autocomplete="url"
                />
                <p class="dj-auth-hint">${escapeHtml(tr("haUrlHint"))}</p>
              </div>
            `
                : ""
            }
            ${
              oauthError
                ? `<div class="dj-auth-error" role="alert"><span>⚠️</span><span>${escapeHtml(oauthError)}</span></div>`
                : ""
            }
            <button type="submit" class="dj-auth-btn" ${isAuthenticating ? "disabled" : ""}>
              ${escapeHtml(isAuthenticating ? tr("signingIn") : tr("signInBtn"))}
            </button>
          </form>
          ${
            !isStandalone
              ? `
            <div class="dj-auth-install">
              ${
                canPromptInstall
                  ? `<button type="button" id="dj-auth-install-btn" class="dj-install-btn">⬇️ ${escapeHtml(tr("installBtn"))}</button>`
                  : `<div>${escapeHtml(isIos ? tr("installIosHint") : tr("installGenericHint"))}</div>`
              }
              ${
                sameOriginPwa && !isIos
                  ? `<div class="dj-auth-coexist">${escapeHtml(tr("coexistHint"))}</div>`
                  : ""
              }
            </div>
          `
              : ""
          }
        </div>
      </div>
    `;

    const langSelect = document.getElementById("dj-auth-lang");
    langSelect?.addEventListener("change", () => {
      const urlInput = document.getElementById("dj-ha-url");
      if (urlInput) haBaseUrl = urlInput.value;
      uiLang = langSelect.value;
      safeLocalStorage()?.setItem(PWA_LANG_KEY, uiLang);
      renderSignIn();
    });

    const form = document.getElementById("dj-auth-form");
    form?.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const urlInput = document.getElementById("dj-ha-url");
      startLogin(urlInput ? urlInput.value : haBaseUrl);
    });

    const installBtn = document.getElementById("dj-auth-install-btn");
    installBtn?.addEventListener("click", () => {
      void promptInstall();
    });
  };

  const mountPanel = async () => {
    cleanupConnection();
    oauthStatus = "authenticated";
    oauthError = "";

    const origin = normalizeOrigin(haBaseUrl);
    const client = new HAWebSocketClient({
      baseUrl: origin,
      accessToken: "",
      getAccessToken: (forceRefresh) =>
        getValidOAuthAccessToken({
          origin,
          forceRefresh,
          clientOrigin: window.location.origin,
        }),
    });
    wsClient = client;

    let config = null;
    try {
      config = await client.sendCommand({ type: "get_config" }).catch(() => null);
    } catch (err) {
      if (err instanceof HAOAuthExpiredError || err?.code === "auth_invalid") {
        clearStoredOAuthTokens();
        cleanupConnection();
        oauthStatus = "unauthenticated";
        oauthError = tr("sessionExpired");
        renderSignIn();
        return;
      }
      oauthStatus = "unauthenticated";
      oauthError = err instanceof Error ? err.message : tr("exchangeFailed");
      cleanupConnection();
      renderSignIn();
      return;
    }

    const base = resolveAssetBaseUrl();
    await import(`${base}ma-dj-panel.js`);
    const panel = document.createElement("ma-dj-panel");
    panel.setAttribute("standalone-pwa", "");
    const detectedLang =
      (config && config.language) ||
      (typeof navigator !== "undefined" ? navigator.language : "en") ||
      "en";

    panel.hass = {
      config,
      language: detectedLang,
      locale: { language: detectedLang },
      connection: {
        subscribeMessage: (callback, subscribeMessage) =>
          client.subscribeMessage(callback, subscribeMessage),
      },
      callWS: (msg) => client.sendCommand(msg),
    };
    panel.pwaContext = buildPwaContext();
    activePanel = panel;
    root.innerHTML = "";
    root.appendChild(panel);
  };

  const init = async () => {
    const { code, state, error } = extractOAuthCallbackParams(window.location.search);
    if (error) {
      oauthError = tr("oauthDenied", { error });
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // ignore
      }
      renderSignIn();
      return;
    }
    if (code) {
      oauthStatus = "authenticating";
      renderSignIn();
      const verification = verifyAndConsumeOAuthStateWithContext(state);
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch {
        // ignore
      }
      if (!verification.valid) {
        oauthStatus = "unauthenticated";
        oauthError = tr("stateMismatch");
        renderSignIn();
        return;
      }
      const targetHa = verification.haBaseUrl || haBaseUrl || loadStoredOAuthTargetUrl();
      if (!targetHa) {
        oauthStatus = "unauthenticated";
        oauthError = tr("invalidUrl");
        renderSignIn();
        return;
      }
      haBaseUrl = targetHa;
      try {
        await exchangeOAuthCode({
          origin: targetHa,
          code,
          clientOrigin: window.location.origin,
        });
        await mountPanel();
      } catch (err) {
        oauthStatus = "unauthenticated";
        oauthError = err instanceof Error ? err.message : tr("exchangeFailed");
        renderSignIn();
      }
      return;
    }

    const stored = haBaseUrl ? loadStoredOAuthTokens(haBaseUrl) : loadStoredOAuthTokens();
    if (stored) {
      haBaseUrl = stored.baseUrl;
      await mountPanel();
      return;
    }
    renderSignIn();
  };

  void init();
}

function bootstrap() {
  if (typeof document === "undefined") return;
  const root = document.getElementById("app-root");
  if (!root) return;
  if (isGuestRoute()) {
    void bootstrapGuestMode(root);
    return;
  }
  bootstrapHostPwa(root);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  bootstrap();
}
