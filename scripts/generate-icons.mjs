import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const iconsDir = path.join(root, 'extension', 'icons');
const storeDir = path.join(root, 'store-assets');
fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(storeDir, { recursive: true });

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Could not find Chrome or Edge binary.');
}

/**
 * Official IPCrazy Web Scraper Logo — built on IPCrazy's iconic "Crazy Eyes"
 * blue squircle (#4F8DFF -> #2F6FF0) + #F2B33D gold zigzag DNA, adapted for
 * visual web scraping with DOM selector corner brackets, subtle structured-data
 * grid lines, and a crisp bottom-right dark-navy + gold Extract badge.
 */
function buildSvg(variant = 'regular', size = 512) {
  const small = variant === 'small';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4F8DFF"/>
      <stop offset="100%" stop-color="#2F6FF0"/>
    </linearGradient>
    <linearGradient id="badgeGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="100%" stop-color="#F2B33D"/>
    </linearGradient>
    <clipPath id="squircle">
      <rect width="64" height="64" rx="15"/>
    </clipPath>
  </defs>

  <g clip-path="url(#squircle)">
    <!-- Official IPCrazy blue gradient squircle -->
    <rect width="64" height="64" rx="15" fill="url(#bg)"/>

    ${small ? '' : `
    <!-- Subtle structured-data grid lines -->
    <g stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1">
      <line x1="0" y1="16" x2="64" y2="16"/>
      <line x1="0" y1="32" x2="64" y2="32"/>
      <line x1="0" y1="48" x2="64" y2="48"/>
      <line x1="16" y1="0" x2="16" y2="64"/>
      <line x1="32" y1="0" x2="32" y2="64"/>
      <line x1="48" y1="0" x2="48" y2="64"/>
    </g>

    <!-- Crisp DOM visual selector corner brackets -->
    <g fill="none" stroke="#FFFFFF" stroke-opacity="0.62" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6.5 13.5 V8.5 Q6.5 6.5 8.5 6.5 H13.5"/>
      <path d="M50.5 6.5 H55.5 Q57.5 6.5 57.5 8.5 V13.5"/>
      <path d="M6.5 50.5 V55.5 Q6.5 57.5 8.5 57.5 H13.5"/>
    </g>
    `}

    <!-- Signature IPCrazy Crazy Eyes (cleanly spaced above the scraper badge) -->
    ${small ? `
      <circle cx="19.5" cy="22.5" r="12.2" fill="#FFFFFF"/>
      <circle cx="23.8" cy="18.6" r="5.5" fill="#091B36"/>
      <circle cx="43.5" cy="24.5" r="8.4" fill="#FFFFFF"/>
      <circle cx="40.6" cy="27.4" r="4.0" fill="#091B36"/>
    ` : `
      <circle cx="20.5" cy="23" r="11.2" fill="#FFFFFF"/>
      <circle cx="24.4" cy="19.2" r="4.9" fill="#091B36"/>
      <circle cx="26.0" cy="17.6" r="1.45" fill="#FFFFFF"/>

      <circle cx="43.8" cy="25.2" r="8.0" fill="#FFFFFF"/>
      <circle cx="41.0" cy="28.1" r="3.6" fill="#091B36"/>
      <circle cx="42.1" cy="26.9" r="1.05" fill="#FFFFFF"/>
    `}

    <!-- Signature IPCrazy golden zigzag mouth (with clean breathing gap before badge) -->
    <path
      d="${small ? 'M10.5 47.5 l5.4-4.0 5.4 4.0 5.4-4.0 4.5 3.3' : 'M11.5 46.8 l4.3-3.5 4.3 3.5 4.3-3.5 4.3 3.5 3.6-2.9'}"
      fill="none"
      stroke="#F2B33D"
      stroke-width="${small ? '5.0' : '3.8'}"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </g>

  <!-- Scraper Extract Badge (bottom-right: crisp dark-navy coin + IPCrazy gold ring + extract arrow) -->
  <g>
    <circle cx="49.5" cy="49.5" r="${small ? '13.2' : '12.2'}" fill="#091B36" stroke="url(#badgeGold)" stroke-width="${small ? '2.6' : '2.2'}"/>
    ${small ? `
      <path d="M49.5 42.5 V53.8 M44.6 49.6 L49.5 54.5 L54.4 49.6" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    ` : `
      <path d="M49.5 42.5 V51.8 M45.4 48.1 L49.5 52.2 L53.6 48.1" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44.1 55.2 H54.9" fill="none" stroke="#F2B33D" stroke-width="2.2" stroke-linecap="round"/>
    `}
  </g>
</svg>`;
}

// Save canonical vector SVG
fs.writeFileSync(path.join(iconsDir, 'icon.svg'), buildSvg('regular', 128), 'utf8');

const browser = findBrowser();
const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'ipcrazy-scraper-icon-'));
const regular512 = path.join(storeDir, 'icon-512.png');
const small512 = path.join(tmpProfile, 'small-512.png');

function render512(variant, outPath) {
  const svg = buildSvg(variant, 512);
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    html, body { margin: 0; padding: 0; width: 512px; height: 512px; overflow: hidden; background: transparent; }
    svg { display: block; width: 512px; height: 512px; }
  </style></head><body>${svg}</body></html>`;
  const tmpHtml = path.join(tmpProfile, `icon_${variant}.html`);
  fs.writeFileSync(tmpHtml, html, 'utf8');
  execFileSync(
    browser,
    [
      '--headless=new',
      `--user-data-dir=${tmpProfile}`,
      '--no-first-run',
      '--disable-extensions',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      '--force-device-scale-factor=1',
      '--window-size=512,512',
      `--screenshot=${outPath}`,
      pathToFileURL(tmpHtml).href,
    ],
    { stdio: 'pipe', timeout: 25000 }
  );
}

try {
  render512('regular', regular512);
  render512('small', small512);

  // Supersampled LANCZOS downsample to 128/48 (regular) and 32/16 (small) with crisp RGBA transparency
  const py = `
import os
from PIL import Image
reg = Image.open(r"${regular512}").convert("RGBA")
sml = Image.open(r"${small512}").convert("RGBA")
for sz, src, name in [
    (128, reg, "icon128.png"),
    (48, reg, "icon48.png"),
    (32, sml, "icon32.png"),
    (16, sml, "icon16.png"),
]:
    out = src.resize((sz, sz), Image.Resampling.LANCZOS)
    p = os.path.join(r"${iconsDir}", name)
    out.save(p, "PNG", optimize=True)
    print("ICON", name, out.size, out.mode)
print("ICON icon-512.png", reg.size, reg.mode)
`;
  execFileSync('python', ['-c', py], { stdio: 'inherit' });
} finally {
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}
