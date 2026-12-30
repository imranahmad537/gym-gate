// Generates the app icons from an inline SVG. Run: node scripts/make-icons.mjs
// Keep the shapes in sync with components/logo.tsx.
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const glyph = `<path d="M18.36 5.64A9 9 0 1 0 21 12H13" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="10.8" y="7.8" width="3" height="8.4" rx="1.5" fill="#b9aef8"/>
  <rect x="7.4" y="9.6" width="2.4" height="4.8" rx="1.2" fill="#fbe08a"/>`;

const svg = (size, pad, radius) => {
  const inner = size - pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#111114"/>
  <svg x="${pad}" y="${pad}" width="${inner}" height="${inner}" viewBox="0 0 24 24">${glyph}</svg></svg>`;
};
const png = (source, size, file) => sharp(Buffer.from(source)).resize(size, size).png().toFile(file);

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/logo.svg', `${svg(512, 88, 116)}\n`);
await png(svg(512, 88, 116), 512, 'public/icons/icon-512.png');
await png(svg(512, 88, 116), 192, 'public/icons/icon-192.png');
await png(svg(512, 124, 0), 512, 'public/icons/maskable-512.png');
await png(svg(512, 96, 0), 180, 'public/icons/apple-touch-icon.png');
await png(svg(512, 48, 116), 32, 'public/favicon.png');
console.log('icons written');
