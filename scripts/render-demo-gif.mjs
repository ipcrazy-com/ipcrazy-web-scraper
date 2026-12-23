import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const storeDir = path.join(root, 'store-assets');
const webImgDir = 'd:/ipcrazy/public/images/web-scraper';

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Chrome/Edge not found');
}

const b64 = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
const iconUrl = b64(path.join(root, 'extension/icons/icon128.png'));

// 100% synthetic sample public catalog dataset (no third-party trademarks, logos, or real platform UI)
const SYNTHETIC_ITEMS = [
  { rank: 1, sku: 'AK-75-ALU', title: 'AeroKey 75% Aluminum Keyboard', category: 'Input Devices', rating: '4.9', price: '$149.00', stock: '1,240' },
  { rank: 2, sku: 'DP-4K-100', title: 'DockPro USB-C 4K Dual Monitor Hub', category: 'Docking', rating: '4.8', price: '$89.50', stock: '860' },
  { rank: 3, sku: 'EL-VM-PRO', title: 'ErgoLift Vertical Wireless Mouse', category: 'Input Devices', rating: '4.7', price: '$54.00', stock: '2,130' },
  { rank: 4, sku: 'SW-MIC-02', title: 'StudioWave USB Condenser Desk Mic', category: 'Audio', rating: '4.9', price: '$119.00', stock: '645' },
  { rank: 5, sku: 'CT-27-144', title: 'ColorTrue 27" IPS 144Hz Monitor', category: 'Displays', rating: '4.8', price: '$299.00', stock: '412' },
  { rank: 6, sku: 'NV-TB4-01', title: 'SwiftBay Thunderbolt 4 NVMe Dock', category: 'Storage', rating: '4.8', price: '$69.00', stock: '930' },
];

function renderSyntheticWebpage(s) {
  const rowsHtml = SYNTHETIC_ITEMS.map((item, idx) => {
    const rowHighlighted = s.detected;
    const titlePick = s.pickTitle && idx === 0;
    const pricePick = s.pickPrice && idx === 0;
    return `
      <div class="cat-row ${rowHighlighted ? 'row-hl' : ''}">
        ${rowHighlighted ? `<span class="row-tag">Row #${item.rank}</span>` : ''}
        <div class="cat-rank">#${item.rank}</div>
        <div class="cat-thumb">
          <div class="thumb-glyph">${item.sku.slice(0, 2)}</div>
        </div>
        <div class="cat-main">
          <div class="cat-title ${titlePick ? 'el-picked' : ''}">${item.title}</div>
          <div class="cat-meta">
            <span class="cat-cat">${item.category}</span>
            <span class="cat-sku mono">SKU: ${item.sku}</span>
            <span class="cat-rating">★ ${item.rating}</span>
          </div>
        </div>
        <div class="cat-right">
          <div class="cat-price ${pricePick ? 'el-picked' : ''}">${item.price}</div>
          <div class="cat-stock">In stock · ${item.stock}</div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="mock-site">
      <div class="site-head">
        <div class="site-brand">
          <span class="site-dot"></span>
          <span>OpenCatalog Demo</span>
          <span class="site-tag">Synthetic Public Dataset</span>
        </div>
        <div class="site-sub">Public Hardware Directory · Page 1 of 5 (50 items)</div>
      </div>
      <div class="cat-list">
        ${rowsHtml}
      </div>
    </div>
  `;
}

function renderSceneHtml(s) {
  const fieldsHtml = (s.fields || []).map((f) => `
    <div class="f-row ${f.highlight ? 'f-new' : ''}">
      <span class="f-name"><strong>${f.name}</strong> <span class="f-sel mono">${f.sel}</span></span>
      <span class="f-tag">${f.attr}</span>
    </div>
  `).join('');

  const previewHtml = s.showPreview ? `
    <div class="pv-box">
      <div class="pv-head">
        <span>Preview · <strong>50 rows</strong></span>
        <span class="pv-ok">● Done</span>
      </div>
      <table class="pv-tbl">
        <thead><tr><th>#</th><th>title</th><th>sku</th><th>price</th></tr></thead>
        <tbody>
          ${SYNTHETIC_ITEMS.slice(0, 5).map((item) => `
            <tr><td>${item.rank}</td><td><strong>${item.title.slice(0, 18)}…</strong></td><td class="mono">${item.sku}</td><td class="num">${item.price}</td></tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  ` : '';

  const exportToast = s.showExport ? `
    <div class="export-toast">
      <div class="et-title">✓ Exported catalog-sample.csv</div>
      <div class="et-sub">50 rows · UTF-8 BOM (Excel CJK Ready) · 100% Local</div>
    </div>
  ` : '';

  const cursorHtml = s.cursor ? `
    <div class="cursor-wrap" style="left:${s.cursor.x}px; top:${s.cursor.y}px;">
      ${s.cursor.click ? '<div class="click-ring"></div>' : ''}
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M4 3L22 12.5L13.8 14.8L10.5 23L4 3Z" fill="#0f172a" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>
    </div>
  ` : '';

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 660px;
      overflow: hidden;
      font-family: "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #0f172a;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
    .window {
      width: 1080px;
      height: 660px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;
    }
    .chrome-bar {
      height: 44px;
      background: #eef2f6;
      border-bottom: 1px solid #d5dde7;
      padding: 0 14px;
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .dots { display: flex; gap: 6px; }
    .dots span { width: 10px; height: 10px; border-radius: 50%; }
    .dots span:nth-child(1) { background: #f87171; }
    .dots span:nth-child(2) { background: #fbbf24; }
    .dots span:nth-child(3) { background: #34d399; }
    .omnibox {
      flex: 1;
      height: 28px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      padding: 0 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      color: #334155;
    }
    .omnibox .lock { color: #10b981; font-weight: 700; margin-right: 6px; }
    .ext-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9px;
      background: ${s.toolbarActive ? '#dbeafe' : '#ffffff'};
      border: 1.5px solid ${s.toolbarActive ? '#2563eb' : '#cbd5e1'};
      font-size: 12px;
      font-weight: 800;
      color: #1e3a8a;
      box-shadow: ${s.toolbarActive ? '0 0 0 3px rgba(37,99,235,0.22)' : 'none'};
    }
    .ext-btn img { width: 18px; height: 18px; border-radius: 4px; }

    .body {
      flex: 1;
      display: grid;
      grid-template-columns: ${s.panelOpen ? '726px 354px' : '1080px 0px'};
      min-height: 0;
      position: relative;
    }
    .web {
      position: relative;
      background: #f8fafc;
      overflow: hidden;
      border-right: ${s.panelOpen ? '1px solid #dbe4f0' : 'none'};
    }
    .mock-site {
      padding: 12px 20px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .site-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
    }
    .site-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
    }
    .site-dot {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      background: linear-gradient(135deg, #2563eb, #0ea5e9);
    }
    .site-tag {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }
    .site-sub {
      font-size: 11.5px;
      color: #64748b;
      font-weight: 600;
    }
    .cat-list {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .cat-row {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 14px;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 11px;
    }
    .cat-row.row-hl {
      border: 2px dashed #2563eb;
      background: #f5f9ff;
    }
    .row-tag {
      position: absolute;
      top: -9px;
      right: 12px;
      background: #2563eb;
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      padding: 1.5px 7px;
      border-radius: 999px;
    }
    .cat-rank {
      width: 28px;
      font-size: 14px;
      font-weight: 800;
      color: #64748b;
      text-align: center;
    }
    .cat-thumb {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background: linear-gradient(135deg, #e0ecff, #f1f5f9);
      border: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .thumb-glyph {
      font-size: 13px;
      font-weight: 800;
      color: #1d4ed8;
      letter-spacing: 0.04em;
    }
    .cat-main { flex: 1; min-width: 0; }
    .cat-title {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      display: inline-block;
      padding: 1px 4px;
      border-radius: 5px;
    }
    .cat-meta {
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 11.5px;
      color: #64748b;
    }
    .cat-cat {
      background: #f1f5f9;
      color: #334155;
      padding: 1px 7px;
      border-radius: 999px;
      font-weight: 600;
    }
    .cat-rating { color: #d97706; font-weight: 700; }
    .cat-right { text-align: right; flex-shrink: 0; }
    .cat-price {
      font-size: 16px;
      font-weight: 800;
      color: #059669;
      display: inline-block;
      padding: 1px 5px;
      border-radius: 5px;
    }
    .cat-stock {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }
    .el-picked {
      background: #fef3c7;
      outline: 2px solid #f59e0b;
    }

    .panel {
      background: #ffffff;
      padding: 12px 14px;
      display: ${s.panelOpen ? 'flex' : 'none'};
      flex-direction: column;
      gap: 9px;
      overflow: hidden;
    }
    .sp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
    }
    .sp-brand { display: flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 800; color: #0f172a; }
    .sp-brand img { width: 22px; height: 22px; border-radius: 5px; }
    .sp-chip {
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
    }
    .sp-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      background: #f1f5f9;
      padding: 3px;
      border-radius: 8px;
      font-size: 11.5px;
      font-weight: 700;
      text-align: center;
    }
    .sp-tab { padding: 4px 0; border-radius: 6px; color: #64748b; }
    .sp-tab.on { background: #fff; color: #2563eb; box-shadow: 0 1px 2px rgba(15,23,42,0.08); }
    .sp-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .btn {
      text-align: center;
      padding: 8px 6px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
    }
    .btn.primary { background: #2563eb; border-color: #2563eb; color: #fff; }
    .btn.active-ring { box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.28); }
    .btn.amber-ring { background: #fffbeb; border-color: #f59e0b; color: #b45309; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.28); }

    .box {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 8px 10px;
      background: #f8fafc;
    }
    .box-h {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10.5px;
      font-weight: 800;
      color: #64748b;
      text-transform: uppercase;
      margin-bottom: 6px;
    }
    .match-pill { background: #dbeafe; color: #1d4ed8; padding: 1.5px 7px; border-radius: 999px; font-size: 10.5px; text-transform: none; }
    .sel-bar {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 11px;
      color: #1e293b;
      margin-bottom: 6px;
    }
    .f-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 4.5px 8px;
      font-size: 11.5px;
      margin-bottom: 4px;
    }
    .f-row:last-child { margin-bottom: 0; }
    .f-row.f-new { border-color: #f59e0b; background: #fffbeb; }
    .f-sel { color: #64748b; font-size: 10.5px; margin-left: 4px; }
    .f-tag { font-size: 10px; font-weight: 700; color: #2563eb; background: #eff6ff; padding: 1.5px 6px; border-radius: 4px; }

    .mode-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      color: #334155;
    }
    .mode-pill { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px; }

    .run-btn {
      text-align: center;
      padding: 9px;
      border-radius: 9px;
      font-size: 12.5px;
      font-weight: 800;
      background: ${s.running ? 'linear-gradient(90deg, #059669, #10b981)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)'};
      color: #ffffff;
      box-shadow: ${s.runRing ? '0 0 0 3px rgba(37,99,235,0.3)' : 'none'};
    }
    .pv-box {
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      background: #ffffff;
      overflow: hidden;
    }
    .pv-head {
      background: #f8fafc;
      padding: 5px 9px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #334155;
    }
    .pv-ok { color: #059669; font-weight: 800; }
    .pv-tbl { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    .pv-tbl th { text-align: left; padding: 4px 6px; background: #f8fafc; color: #64748b; border-bottom: 1px solid #e2e8f0; }
    .pv-tbl td { padding: 4.5px 6px; border-bottom: 1px solid #f1f5f9; color: #0f172a; }
    .pv-tbl td.num { color: #059669; font-weight: 800; }

    .ex-row { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 6px; margin-top: auto; }
    .ex-btn {
      text-align: center;
      padding: 7px 4px;
      border-radius: 7px;
      font-size: 11.5px;
      font-weight: 800;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
    }
    .ex-btn.hot {
      background: #2563eb;
      border-color: #2563eb;
      color: #ffffff;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.28);
    }

    .caption-bar {
      height: 52px;
      background: linear-gradient(90deg, #0f172a 0%, #1e293b 100%);
      color: #ffffff;
      padding: 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }
    .cap-left { display: flex; align-items: center; gap: 11px; }
    .cap-step {
      background: #f2b33d;
      color: #091b36;
      font-size: 12px;
      font-weight: 900;
      padding: 4px 10px;
      border-radius: 999px;
      letter-spacing: 0.03em;
    }
    .cap-text { font-size: 14px; font-weight: 700; color: #f8fafc; }
    .cap-dots { display: flex; gap: 6px; }
    .cap-dots span { width: 8px; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.25); }
    .cap-dots span.on { width: 22px; background: #4f8dff; }

    .export-toast {
      position: absolute;
      left: 20px;
      bottom: 62px;
      background: #091b36;
      color: #ffffff;
      border: 2px solid #f2b33d;
      border-radius: 11px;
      padding: 9px 14px;
      box-shadow: 0 14px 32px rgba(9, 27, 54, 0.32);
      z-index: 50;
    }
    .et-title { font-size: 14px; font-weight: 800; color: #34d399; }
    .et-sub { font-size: 12px; color: #cbd5e1; margin-top: 3px; }

    .cursor-wrap {
      position: absolute;
      z-index: 99;
      pointer-events: none;
      transform: translate(-4px, -3px);
    }
    .click-ring {
      position: absolute;
      left: -12px;
      top: -12px;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid #f59e0b;
      background: rgba(245, 158, 11, 0.25);
    }
  </style></head><body>
  <div class="window">
    <div class="chrome-bar">
      <div class="dots"><span></span><span></span><span></span></div>
      <div class="omnibox">
        <span><span class="lock">🔒</span>https://catalog.example.com/hardware?page=1</span>
        <span style="color:#64748b;font-size:11px;">Public Catalog Demo</span>
      </div>
      <div class="ext-btn"><img src="${iconUrl}" /> CrazyScraper</div>
    </div>

    <div class="body">
      <div class="web">
        ${renderSyntheticWebpage(s)}
      </div>
      <div class="panel">
        <div class="sp-head">
          <div class="sp-brand"><img src="${iconUrl}" /> CrazyScraper</div>
          <div class="sp-chip">${s.proxyBadge || '● Proxy Ready'}</div>
        </div>
        <div class="sp-tabs">
          <div class="sp-tab on">Extract</div>
          <div class="sp-tab">Proxy (3)</div>
          <div class="sp-tab">Recipes</div>
        </div>
        <div class="sp-actions">
          <div class="btn primary ${s.detectRing ? 'active-ring' : ''}">✦ Auto-Detect</div>
          <div class="btn ${s.pickRing ? 'amber-ring' : ''}">＋ Pick Field</div>
        </div>

        ${s.detected ? `
          <div class="box">
            <div class="box-h">
              <span>Row Container</span>
              <span class="match-pill">50 rows matched</span>
            </div>
            <div class="sel-bar mono">.cat-row</div>
            ${fieldsHtml}
          </div>
        ` : `
          <div class="box" style="text-align:center;padding:24px 12px;color:#64748b;font-size:12px;">
            Click <strong>✦ Auto-Detect</strong> to highlight repeating rows, or <strong>＋ Pick Field</strong> to select custom columns visually.
          </div>
        `}

        ${!s.showPreview ? `
          <div class="box">
            <div class="box-h"><span>Pagination &amp; Proxy</span></div>
            <div class="mode-row">
              <span class="mode-pill">Click Next · 5 pages</span>
              <span style="font-size:11px;color:#059669;font-weight:700;">↻ Session / 2p</span>
            </div>
          </div>
        ` : ''}

        <div class="run-btn">${s.runLabel || '▶ Start Extraction'}</div>

        ${previewHtml}

        <div class="ex-row">
          <div class="ex-btn ${s.exportRing ? 'hot' : ''}">⬇ CSV</div>
          <div class="ex-btn">⬇ JSON</div>
          <div class="ex-btn">📋 Copy TSV</div>
        </div>
      </div>
    </div>

    ${exportToast}
    ${cursorHtml}

    <div class="caption-bar">
      <div class="cap-left">
        <span class="cap-step">STEP ${s.step} / 5</span>
        <span class="cap-text">${s.caption}</span>
      </div>
      <div class="cap-dots">
        ${[1, 2, 3, 4, 5].map((n) => `<span class="${n === s.step ? 'on' : ''}"></span>`).join('')}
      </div>
    </div>
  </div>
  </body></html>`;
}

const frames = [
  {
    name: 'f01',
    durationMs: 1800,
    step: 1,
    caption: 'Open a public catalog page (catalog.example.com) and click CrazyScraper in Chrome toolbar',
    panelOpen: false,
    toolbarActive: true,
    cursor: { x: 1005, y: 26, click: true },
  },
  {
    name: 'f02',
    durationMs: 1400,
    step: 2,
    caption: 'Click ✦ Auto-Detect in the Side Panel to locate repeating product cards automatically',
    panelOpen: true,
    detected: false,
    detectRing: true,
    cursor: { x: 815, y: 148, click: true },
  },
  {
    name: 'f03',
    durationMs: 2000,
    step: 2,
    caption: 'Detected repeating .cat-row cards with live Row #1–#6 dashed highlights',
    panelOpen: true,
    detected: true,
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
    ],
    cursor: { x: 965, y: 148, click: false },
  },
  {
    name: 'f04',
    durationMs: 1900,
    step: 3,
    caption: 'Click ＋ Pick Field and select a product title to add the title column',
    panelOpen: true,
    detected: true,
    pickRing: true,
    pickTitle: true,
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'title', sel: '.cat-title', attr: 'text', highlight: true },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
    ],
    cursor: { x: 240, y: 145, click: true },
  },
  {
    name: 'f05',
    durationMs: 2000,
    step: 3,
    caption: 'Select the price label to add a cleaned price column — zero code required',
    panelOpen: true,
    detected: true,
    pickRing: true,
    pickTitle: true,
    pickPrice: true,
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'title', sel: '.cat-title', attr: 'text' },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
      { name: 'price', sel: '.cat-price', attr: 'price', highlight: true },
    ],
    cursor: { x: 648, y: 148, click: true },
  },
  {
    name: 'f06',
    durationMs: 1400,
    step: 4,
    caption: 'Configure pagination & optional regional proxy session, then click ▶ Start Extraction',
    panelOpen: true,
    detected: true,
    runRing: true,
    runLabel: '▶ Start Extraction',
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'title', sel: '.cat-title', attr: 'text' },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
      { name: 'price', sel: '.cat-price', attr: 'price' },
    ],
    cursor: { x: 902, y: 405, click: true },
  },
  {
    name: 'f07',
    durationMs: 2200,
    step: 4,
    caption: 'Extracted 50 deduplicated public catalog rows locally with live table preview',
    panelOpen: true,
    detected: true,
    running: true,
    runLabel: '✓ Extracted 50 Rows · 0 Dupes',
    showPreview: true,
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'title', sel: '.cat-title', attr: 'text' },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
      { name: 'price', sel: '.cat-price', attr: 'price' },
    ],
    cursor: { x: 808, y: 582, click: false },
  },
  {
    name: 'f08',
    durationMs: 3000,
    step: 5,
    caption: 'Export UTF-8 BOM CSV, JSON, Markdown, or copy TSV directly to spreadsheets',
    panelOpen: true,
    detected: true,
    running: true,
    runLabel: '✓ Extracted 50 Rows · 0 Dupes',
    showPreview: true,
    exportRing: true,
    showExport: true,
    fields: [
      { name: 'sku', sel: '.cat-sku', attr: 'text' },
      { name: 'title', sel: '.cat-title', attr: 'text' },
      { name: 'rating', sel: '.cat-rating', attr: 'text' },
      { name: 'price', sel: '.cat-price', attr: 'price' },
    ],
    cursor: { x: 800, y: 580, click: true },
  },
];

const browser = findBrowser();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crazyscraper-demo-'));
const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'crazyscraper-demo-prof-'));
const rendered = [];

try {
  for (const f of frames) {
    const htmlPath = path.join(tmpDir, `${f.name}.html`);
    const pngPath = path.join(tmpDir, `${f.name}.png`);
    fs.writeFileSync(htmlPath, renderSceneHtml(f), 'utf8');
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
        '--force-device-scale-factor=1',
        '--window-size=1080,660',
        `--screenshot=${pngPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: 'pipe', timeout: 30000 }
    );
    rendered.push({ path: pngPath, duration: f.durationMs });
    console.log('FRAME', f.name, fs.statSync(pngPath).size, 'bytes');
  }

  fs.mkdirSync(storeDir, { recursive: true });
  fs.mkdirSync(webImgDir, { recursive: true });
  const gifOut = path.join(storeDir, 'demo-catalog.gif');
  const posterOut = path.join(storeDir, 'demo-catalog-poster.png');
  const webpOut = path.join(webImgDir, 'demo-ranking.webp');
  fs.copyFileSync(rendered[7].path, posterOut);

  const metaJson = JSON.stringify(rendered);
  const py = `
import json, os
from PIL import Image

items = json.loads(r'''${metaJson}''')
imgs_rgb = [Image.open(it['path']).convert('RGB') for it in items]
durations = [it['duration'] for it in items]

imgs_rgb[0].save(
    r"${webpOut}",
    save_all=True,
    append_images=imgs_rgb[1:],
    duration=durations,
    loop=0,
    quality=86,
    method=4,
)

gif_imgs = [im.resize((960, 587), Image.Resampling.LANCZOS).quantize(colors=256, method=Image.Quantize.MEDIANCUT) for im in imgs_rgb]
gif_imgs[0].save(
    r"${gifOut}",
    save_all=True,
    append_images=gif_imgs[1:],
    duration=durations,
    loop=0,
    optimize=True,
)
print("GIF_BYTES:", os.path.getsize(r"${gifOut}"))
print("WEBP_BYTES:", os.path.getsize(r"${webpOut}"))
`;
  execFileSync('python', ['-c', py], { stdio: 'inherit' });
} finally {
  fs.rmSync(tmpProfile, { recursive: true, force: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
