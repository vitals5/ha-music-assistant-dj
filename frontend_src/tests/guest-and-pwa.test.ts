import { describe, expect, it } from 'vitest';
import {
  formatCooldownLabel,
  isSafeMediaUrl,
  resolveGuestQrUrl,
  resolveLocalGuestUrl,
  resolvePwaLaunchUrl,
} from '../src/utils/dj-helpers';
import { generateQrSvgSync } from '../src/utils/qr-code';
import { getStrings } from '../src/utils/i18n';
import {
  HAWebSocketClient,
  buildHostedPwaLaunchUrl,
  buildOAuthAuthorizeUrl,
  createAndStoreOAuthState,
  extractHaUrlParam,
  isGuestRoute,
  resolveTokenEndpoints,
  verifyAndConsumeOAuthStateWithContext,
} from '../../custom_components/ma_dj/frontend/pwa/pwa-app.js';

describe('Guest QR URLs and local SVG generation', () => {
  it('builds official ma-dj.vs-net.uk QR URL with optional ha param', () => {
    expect(resolveGuestQrUrl('abc123')).toBe('https://ma-dj.vs-net.uk/guest?token=abc123');
    expect(resolveGuestQrUrl('abc123', 'https://ha.example.com/')).toBe(
      'https://ma-dj.vs-net.uk/guest?token=abc123&ha=https%3A%2F%2Fha.example.com',
    );
    expect(resolveLocalGuestUrl('abc123', 'http://192.168.1.5:8123')).toBe(
      'http://192.168.1.5:8123/ma-dj-app/guest?token=abc123',
    );
  });

  it('generates a local crisp SVG QR code with zero external calls', () => {
    const url = resolveGuestQrUrl('partyTok_42', 'https://ha.example.com');
    const svg = generateQrSvgSync(url);
    expect(svg).toContain('<svg ');
    expect(svg).toContain('<path d="');
    expect(svg).toContain('</svg>');
    expect(generateQrSvgSync('')).toBe('');
  });

  it('allows guest image proxy URLs while still gating host proxy URLs with authSig', () => {
    expect(isSafeMediaUrl('/api/ma_dj/guest/image?b64=abc&guest_token=xyz')).toBe(true);
    expect(isSafeMediaUrl('https://ha.example.com/api/ma_dj/image?b64=abc')).toBe(false);
    expect(isSafeMediaUrl('https://ha.example.com/api/ma_dj/image?b64=abc&authSig=ok')).toBe(true);
  });

  it('formats cooldown labels cleanly and includes DE/EN guest strings', () => {
    expect(formatCooldownLabel(42)).toBe('42s');
    expect(formatCooldownLabel(60)).toBe('1m');
    expect(formatCooldownLabel(125)).toBe('2m 5s');
    expect(getStrings('de').guestApp.skipCooldown('42s')).toBe('Skip verfügbar in 42s');
    expect(getStrings('en').guestApp.skipCooldown('42s')).toBe('Skip available in 42s');
  });
});

describe('Standalone PWA routing and OAuth helpers', () => {
  it('detects guest routes on hosted domain and HA fallback', () => {
    expect(isGuestRoute('/guest')).toBe(true);
    expect(isGuestRoute('/guest/')).toBe(true);
    expect(isGuestRoute('/ma-dj-app/guest')).toBe(true);
    expect(isGuestRoute('/ma-dj-app/guest/')).toBe(true);
    expect(isGuestRoute('/')).toBe(false);
    expect(isGuestRoute('/ma-dj-app/')).toBe(false);
  });

  it('builds hosted PWA launch, OAuth authorize, and token endpoints', () => {
    expect(resolvePwaLaunchUrl('https://ha.example.com/')).toBe(
      'https://ma-dj.vs-net.uk/?ha=https%3A%2F%2Fha.example.com',
    );
    expect(buildHostedPwaLaunchUrl('https://ha.example.com')).toBe(
      'https://ma-dj.vs-net.uk/?ha=https%3A%2F%2Fha.example.com',
    );
    expect(extractHaUrlParam('?ha=https%3A%2F%2Fha.example.com%2Flovelace')).toBe(
      'https://ha.example.com',
    );
    expect(extractHaUrlParam('?ha=http%3A%2F%2Finsecure.example.com')).toBeNull();

    const authUrl = buildOAuthAuthorizeUrl(
      'https://ha.example.com',
      'state123',
      'https://ma-dj.vs-net.uk',
      '/',
    );
    expect(authUrl).toContain('client_id=https%3A%2F%2Fma-dj.vs-net.uk%2F');
    expect(authUrl).toContain('redirect_uri=https%3A%2F%2Fma-dj.vs-net.uk%2F');
    expect(authUrl).toContain('state=state123');

    expect(resolveTokenEndpoints('https://ha.example.com', 'https://ma-dj.vs-net.uk')).toEqual([
      'https://ha.example.com/ma-dj-app/oauth/token',
      'https://ha.example.com/auth/token',
    ]);
    expect(resolveTokenEndpoints('https://ha.example.com', 'https://ha.example.com')).toEqual([
      'https://ha.example.com/auth/token',
    ]);
  });

  it('round-trips OAuth state verification with HA base URL context', () => {
    const state = createAndStoreOAuthState('https://ha.example.com');
    const result = verifyAndConsumeOAuthStateWithContext(state);
    expect(result).toEqual({ valid: true, haBaseUrl: 'https://ha.example.com' });
    // Single-use token
    expect(verifyAndConsumeOAuthStateWithContext(state).valid).toBe(false);
  });

  it('reconnects HAWebSocketClient and automatically re-subscribes after drop', async () => {
    interface FakeSocket {
      readyState: number;
      sent: Array<Record<string, unknown>>;
      onmessage: ((ev: { data: string }) => void) | null;
      onclose: (() => void) | null;
      onerror: (() => void) | null;
      send: (raw: string) => void;
      close: () => void;
    }

    const sockets: FakeSocket[] = [];
    const client = new HAWebSocketClient({
      baseUrl: 'https://ha.example.com',
      accessToken: 'tok',
      pingIntervalMs: 0,
      initialReconnectMs: 20,
      maxReconnectMs: 40,
      createWebSocket: () => {
        const sock: FakeSocket = {
          readyState: 1,
          sent: [],
          onmessage: null,
          onclose: null,
          onerror: null,
          send(raw: string) {
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            this.sent.push(parsed);
            if (parsed.type === 'auth') {
              this.onmessage?.({ data: JSON.stringify({ type: 'auth_ok' }) });
            } else if (parsed.type === 'ma_dj/subscribe_state') {
              this.onmessage?.({
                data: JSON.stringify({ id: parsed.id, type: 'result', success: true, result: null }),
              });
              this.onmessage?.({
                data: JSON.stringify({
                  id: parsed.id,
                  type: 'event',
                  event: { seq: sockets.length },
                }),
              });
            }
          },
          close() {
            this.readyState = 3;
            this.onclose?.();
          },
        };
        sockets.push(sock);
        queueMicrotask(() => {
          sock.onmessage?.({ data: JSON.stringify({ type: 'auth_required' }) });
        });
        return sock;
      },
    });

    const received: unknown[] = [];
    await client.subscribeMessage((msg) => received.push(msg), { type: 'ma_dj/subscribe_state' });
    expect(received).toEqual([{ seq: 1 }]);
    expect(sockets.length).toBe(1);

    // Simulate unexpected network drop
    sockets[0].close();
    await new Promise((r) => setTimeout(r, 80));
    expect(sockets.length).toBeGreaterThanOrEqual(2);
    expect(received).toEqual([{ seq: 1 }, { seq: 2 }]);
    client.close();
  });
});
