import QRCode from 'qrcode';

/**
 * Generate a crisp, local SVG QR code string with zero external API calls.
 * Uses quiet zone = 2 modules for clean scanning on mobile cameras and TVs.
 */
export function generateQrSvgSync(text: string): string {
  const payload = String(text || '');
  if (!payload) return '';
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const modules = qr.modules;
  const size = modules.size;
  const margin = 2;
  const total = size + margin * 2;
  const parts: string[] = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules.get(x, y)) {
        parts.push(`M${x + margin},${y + margin}h1v1h-1z`);
      }
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" ` +
    `shape-rendering="crispEdges" role="img" aria-label="QR Code">` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<path d="${parts.join('')}" fill="#080a0e"/>` +
    `</svg>`
  );
}
