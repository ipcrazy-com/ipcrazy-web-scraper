import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const storeDir = path.join(root, 'store-assets');
const webImgDir = 'd:/ipcrazy/public/images/web-scraper';
const rawDir = 'C:/Users/jianf/.gemini/antigravity/brain/6770074f-f4aa-4728-9e9a-d6a5ff3276d9/scratch/demo-autohome/frames_wide';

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

// Crop Autohome left sidebar (x=172..1264, y=68..840 -> 1092x772) so ranking rows are large & crystal clear!
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crazyscraper-demo-'));
execFileSync('python', ['-c', `
from PIL import Image
import os
for name in ['wide_1_raw.png', 'wide_2_detected.png', 'wide_3_pick_model.png', 'wide_4_pick_sales.png']:
    im = Image.open(os.path.join(r"${rawDir}", name)).convert("RGB")
    cropped = im.crop((172, 68, 1264, 840))
    cropped.save(os.path.join(r"${tmpDir}", name), "PNG")
`], { stdio: 'inherit' });

const b64 = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
const iconUrl = b64(path.join(root, 'extension/icons/icon128.png'));
const img1 = b64(path.join(tmpDir, 'wide_1_raw.png'));
const img2 = b64(path.join(tmpDir, 'wide_2_detected.png'));
const img3 = b64(path.join(tmpDir, 'wide_3_pick_model.png'));
const img4 = b64(path.join(tmpDir, 'wide_4_pick_sales.png'));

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
        <thead><tr><th>#</th><th>model</th><th>price</th><th>sales</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><strong>星愿</strong></td><td>6.48-9.48万</td><td class="num">58527</td></tr>
          <tr><td>2</td><td><strong>元UP</strong></td><td>7.48-11.98万</td><td class="num">35836</td></tr>
          <tr><td>3</td><td><strong>Model Y</strong></td><td>26.35-36.90万</td><td class="num">35339</td></tr>
          <tr><td>4</td><td><strong>宏光MINIEV</strong></td><td>3.58-5.58万</td><td class="num">28711</td></tr>
          <tr><td>5</td><td><strong>钛7</strong></td><td>17.98-23.98万</td><td class="num">25266</td></tr>
        </tbody>
      </table>
    </div>
  ` : '';

  const exportToast = s.showExport ? `
    <div class="export-toast">
      <div class="et-title">✓ Exported autohome-sales-rank.csv</div>
      <div class="et-sub">50 rows · UTF-8 BOM (Excel 中文零乱码) · 100% Local</div>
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
    /* Chrome top bar */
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

    /* Main split viewport */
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
    .web img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top left;
      display: block;
    }

    /* CrazyScraper Side Panel */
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
    .pv-tbl { width: 100%; border-collapse: collapse; font-size: 10.8px; }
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

    /* Bottom step banner */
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
    .cap-text { font-size: 14.5px; font-weight: 700; color: #f8fafc; }
    .cap-dots { display: flex; gap: 6px; }
    .cap-dots span { width: 8px; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.25); }
    .cap-dots span.on { width: 22px; background: #4f8dff; }

    /* Export success toast */
    .export-toast {
      position: absolute;
      left: 24px;
      bottom: 72px;
      background: #091b36;
      color: #ffffff;
      border: 2px solid #f2b33d;
      border-radius: 13px;
      padding: 12px 16px;
      box-shadow: 0 18px 40px rgba(9, 27, 54, 0.35);
      z-index: 50;
    }
    .et-title { font-size: 14px; font-weight: 800; color: #34d399; }
    .et-sub { font-size: 12px; color: #cbd5e1; margin-top: 3px; }

    /* Cursor & click ripple */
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
        <span><span class="lock">🔒</span>https://www.autohome.com.cn/rank/1</span>
        <span style="color:#64748b;font-size:11px;">汽车之家销量榜 · 2026年11月</span>
      </div>
      <div class="ext-btn"><img src="${iconUrl}" /> CrazyScraper</div>
    </div>

    <div class="body">
      <div class="web">
        <img src="${s.webImg}" />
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
            <div class="sel-bar mono">div[data-rank-num]</div>
            ${fieldsHtml}
          </div>
        ` : `
          <div class="box" style="text-align:center;padding:24px 12px;color:#64748b;font-size:12px;">
            Click <strong>✦ Auto-Detect</strong> to lock all ranking rows automatically, or <strong>＋ Pick Field</strong> to click elements on the page.
          </div>
        `}

        ${!s.showPreview ? `
          <div class="box">
            <div class="box-h"><span>Pagination & Proxy</span></div>
            <div class="mode-row">
              <span class="mode-pill">Infinite Scroll · 3 pages</span>
              <span style="font-size:11px;color:#059669;font-weight:700;">↻ Rotate / 2p</span>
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

// 8 crisp storyboard frames covering the complete 5-step Autohome scrape workflow (~15s loop)
const frames = [
  {
    name: 'f01',
    durationMs: 1800,
    step: 1,
    caption: '打开汽车之家销量榜 (autohome.com.cn/rank/1)，点击工具栏 CrazyScraper 图标唤出侧边栏',
    webImg: img1,
    panelOpen: false,
    toolbarActive: true,
    cursor: { x: 1005, y: 26, click: true },
  },
  {
    name: 'f02',
    durationMs: 1400,
    step: 2,
    caption: '点击侧边栏「✦ Auto-Detect 自动探测」，自动识别页面中的榜单列表结构',
    webImg: img1,
    panelOpen: true,
    detected: false,
    detectRing: true,
    cursor: { x: 815, y: 148, click: true },
  },
  {
    name: 'f03',
    durationMs: 2000,
    step: 2,
    caption: '瞬间锁定 50 条车系榜单（蓝色虚线框 + Row #1~#7 实时高亮确认）',
    webImg: img2,
    panelOpen: true,
    detected: true,
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
    ],
    cursor: { x: 965, y: 148, click: false },
  },
  {
    name: 'f04',
    durationMs: 1900,
    step: 3,
    caption: '点击「＋ Pick Field 点选字段」→ 在页面轻点「星愿」自动添加 model 车型列',
    webImg: img3,
    panelOpen: true,
    detected: true,
    pickRing: true,
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'model', sel: 'div.tw-font-semibold', attr: 'text', highlight: true },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
    ],
    cursor: { x: 205, y: 120, click: true },
  },
  {
    name: 'f05',
    durationMs: 2000,
    step: 3,
    caption: '继续轻点「58527」添加 sales 销量列 — 零代码完成全部 4 列字段配置',
    webImg: img4,
    panelOpen: true,
    detected: true,
    pickRing: true,
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'model', sel: 'div.tw-font-semibold', attr: 'text' },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
      { name: 'sales', sel: 'span.tw-font-medium', attr: 'text', highlight: true },
    ],
    cursor: { x: 492, y: 122, click: true },
  },
  {
    name: 'f06',
    durationMs: 1400,
    step: 4,
    caption: '选好 Infinite Scroll 无限滚动（可开内置代理每 2 页自动换 IP），点击「▶ Start Extraction」',
    webImg: img4,
    panelOpen: true,
    detected: true,
    runRing: true,
    runLabel: '▶ Start Extraction',
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'model', sel: 'div.tw-font-semibold', attr: 'text' },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
      { name: 'sales', sel: 'span.tw-font-medium', attr: 'text' },
    ],
    cursor: { x: 902, y: 405, click: true },
  },
  {
    name: 'f07',
    durationMs: 2200,
    step: 4,
    caption: '秒级抓出全部 50 条真实月销数据（星愿 58527 / 元UP 35836 / Model Y 35339…）',
    webImg: img4,
    panelOpen: true,
    detected: true,
    running: true,
    runLabel: '✓ Extracted 50 Rows · 0 Dupes',
    showPreview: true,
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'model', sel: 'div.tw-font-semibold', attr: 'text' },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
      { name: 'sales', sel: 'span.tw-font-medium', attr: 'text' },
    ],
    cursor: { x: 808, y: 582, click: false },
  },
  {
    name: 'f08',
    durationMs: 3000,
    step: 5,
    caption: '点击「⬇ CSV」一键导出带 UTF-8 BOM 表格（Excel 打开中文零乱码，也可一键复制 TSV）',
    webImg: img4,
    panelOpen: true,
    detected: true,
    running: true,
    runLabel: '✓ Extracted 50 Rows · 0 Dupes',
    showPreview: true,
    exportRing: true,
    showExport: true,
    fields: [
      { name: 'rank', sel: 'span.tw-font-bold', attr: 'text' },
      { name: 'model', sel: 'div.tw-font-semibold', attr: 'text' },
      { name: 'price', sel: 'div:nth-child(3)', attr: 'text' },
      { name: 'sales', sel: 'span.tw-font-medium', attr: 'text' },
    ],
    cursor: { x: 800, y: 580, click: true },
  },
];

const browser = findBrowser();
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

  // Stitch into BOTH optimized animated GIF (GitHub README) and animated WebP (ipcrazy.com/web-scraper)
  fs.mkdirSync(webImgDir, { recursive: true });
  const gifOut = path.join(storeDir, 'demo-autohome.gif');
  const webpOut = path.join(webImgDir, 'demo-autohome.webp');
  const posterOut = path.join(storeDir, 'demo-autohome-poster.png');
  fs.copyFileSync(rendered[7].path, posterOut);

  const metaJson = JSON.stringify(rendered);
  const py = `
import json, os
from PIL import Image

items = json.loads(r'''${metaJson}''')
imgs_rgb = [Image.open(it['path']).convert('RGB') for it in items]
durations = [it['duration'] for it in items]

# 1. Animated WebP (full 24-bit color, tiny size for ipcrazy.com/web-scraper)
imgs_rgb[0].save(
    r"${webpOut}",
    save_all=True,
    append_images=imgs_rgb[1:],
    duration=durations,
    loop=0,
    quality=86,
    method=4,
)

# 2. Animated GIF (960x587 crisp adaptive palette for GitHub README fast inline load)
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
