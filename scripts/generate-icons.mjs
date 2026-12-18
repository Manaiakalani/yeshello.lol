/**
 * Generates the site favicon and PWA icons from one vector mark.
 *
 * Chromium only promotes an app as installable when a >=192px icon is
 * available, and a maskable icon needs its artwork inside the inner 80% safe
 * zone. Keeping the mark in a single SVG and rendering every output through
 * the browser keeps the favicon, Apple touch icon, and install icons aligned
 * and crisp at every size.
 *
 * Run: node scripts/generate-icons.mjs
 */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const INK = '#1f1a17';
const CREAM = '#fffdf8';
const ORANGE = '#c24700';

function markSvg({ rounded = false, scale = 1 } = {}) {
  const background = rounded
    ? `<rect width="512" height="512" rx="116" fill="${ORANGE}"/>`
    : `<rect width="512" height="512" fill="${ORANGE}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    ${background}
    <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
      <path d="M178 104H334C381.5 104 420 142.5 420 190V254C420 301.5 381.5 340 334 340H236L128 408L154 340H178C130.5 340 92 301.5 92 254V190C92 142.5 130.5 104 178 104Z"
        fill="${CREAM}" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/>
      <path d="M188 158H234V200H276V158H322V284H276V244H234V284H188Z" fill="${INK}"/>
    </g>
  </svg>`;
}

const ICONS = [
  { file: 'icon-192.png', size: 192, rounded: false, scale: 1 },
  { file: 'icon-512.png', size: 512, rounded: false, scale: 1 },
  { file: 'icon-maskable-512.png', size: 512, rounded: false, scale: 0.82 },
  { file: 'apple-touch-icon.png', size: 180, rounded: false, scale: 0.9 },
];

const FAVICON_SIZES = [16, 32, 48];

// ICO container with one PNG-encoded image per size (supported by every
// browser that has shipped in the last decade).
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = [];
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function render(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><meta charset="utf-8">
    <style>
      html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:transparent;}
      svg{display:block;width:${size}px;height:${size}px;}
    </style>
    ${svg}`);
  return page.screenshot({ omitBackground: true });
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  for (const { file, size, rounded, scale } of ICONS) {
    const png = await render(page, markSvg({ rounded, scale }), size);
    writeFileSync(join(ROOT, file), png);
    console.log(`wrote ${file} (${size}x${size})`);
  }

  const faviconImages = [];
  for (const size of FAVICON_SIZES) {
    const png = await render(page, markSvg({ rounded: true }), size);
    faviconImages.push({ size, data: png });
  }
  writeFileSync(join(ROOT, 'favicon.ico'), buildIco(faviconImages));
  console.log(`wrote favicon.ico (${FAVICON_SIZES.join('/')}px)`);

  writeFileSync(join(ROOT, 'favicon.svg'), markSvg({ rounded: true }));
  console.log('wrote favicon.svg');
} finally {
  await browser.close();
}
