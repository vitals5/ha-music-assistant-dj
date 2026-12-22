declare module '*pwa-app.js' {
  export function isGuestRoute(pathname?: string): boolean;
  export function buildHostedPwaLaunchUrl(haBaseUrl: string, hostedBaseUrl?: string): string;
  export function extractHaUrlParam(search: string): string | null;
  export function buildOAuthAuthorizeUrl(
    haBaseUrl: string,
    state: string,
    clientOrigin?: string,
    clientPathname?: string,
  ): string;
  export function resolveTokenEndpoints(haBaseUrl: string, clientOrigin?: string): string[];
  export function createAndStoreOAuthState(haBaseUrl?: string): string;
  export function verifyAndConsumeOAuthStateWithContext(
    receivedState: string | null,
    nowMs?: number,
  ): { valid: boolean; haBaseUrl: string | null };
  export class HAWebSocketClient {
    constructor(options: {
      baseUrl: string;
      accessToken?: string;
      pingIntervalMs?: number;
      initialReconnectMs?: number;
      maxReconnectMs?: number;
      createWebSocket?: (url: string) => unknown;
    });
    subscribeMessage(
      callback: (msg: unknown) => void,
      message: Record<string, unknown>,
    ): Promise<() => void>;
    reconnectNow(): void;
    close(): void;
  }
}
