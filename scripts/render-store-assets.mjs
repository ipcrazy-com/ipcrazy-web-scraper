import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'store-assets');
fs.mkdirSync(outDir, { recursive: true });

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Could not find Chrome or Edge binary for headless screenshot rendering.');
}

const iconB64 = fs.readFileSync(path.join(root, 'extension/icons/icon128.png')).toString('base64');
const iconDataUrl = `data:image/png;base64,${iconB64}`;

const baseCss = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    margin: 0;
    padding: 0;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #0f172a;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    width: 1280px;
    height: 800px;
    background: radial-gradient(circle at 12% 16%, #dbeafe 0%, #f4f8ff 44%, #ffffff 100%);
    position: relative;
    overflow: hidden;
  }
  .canvas::after {
    content: "";
    position: absolute;
    width: 680px;
    height: 680px;
    right: -140px;
    bottom: -220px;
    background: radial-gradient(circle, rgba(37, 99, 235, 0.09) 0%, rgba(37, 99, 235, 0) 70%);
    pointer-events: none;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 7px 15px;
    border-radius: 999px;
    background: rgba(37, 99, 235, 0.1);
    color: #1d4ed8;
    font-size: 15px;
    font-weight: 700;
    margin-bottom: 20px;
  }
  .brand-pill img { width: 22px; height: 22px; border-radius: 5px; }
  h1 {
    font-size: 50px;
    line-height: 1.09;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #0f172a;
  }
  h1 .accent { color: #2563eb; }
  h1 .gold { color: #d97706; }
  .lead {
    margin-top: 16px;
    font-size: 18.5px;
    line-height: 1.55;
    color: #475569;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }
  .chip {
    background: #ffffff;
    border: 1px solid #dbe4f0;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13.5px;
    font-weight: 600;
    color: #334155;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  }
  .card-shadow {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    box-shadow: 0 24px 64px rgba(15, 23, 42, 0.11), 0 4px 16px rgba(37, 99, 235, 0.07);
  }
`;

const slide1Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.slide1 {
  display: grid;
  grid-template-columns: 0.94fr 1.06fr;
  align-items: center;
  padding: 0 64px;
  gap: 44px;
}
.browser-mock {
  height: 644px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bm-bar {
  height: 44px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.bm-dots { display: flex; gap: 6px; }
.bm-dots span { width: 10px; height: 10px; border-radius: 50%; background: #cbd5e1; }
.bm-dots span:nth-child(1) { background: #f87171; }
.bm-dots span:nth-child(2) { background: #fbbf24; }
.bm-dots span:nth-child(3) { background: #34d399; }
.bm-url {
  flex: 1;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  color: #475569;
}
.bm-body {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 296px;
  min-height: 0;
}
.web-pane {
  padding: 18px;
  background: #f8fafc;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.web-title { font-size: 14px; font-weight: 800; color: #334155; display: flex; justify-content: space-between; }
.web-badge { font-size: 11px; color: #2563eb; background: #eff6ff; padding: 2px 8px; border-radius: 999px; border: 1px solid #bfdbfe; }
.prod-card {
  background: #fff;
  border: 2px dashed #2563eb;
  border-radius: 12px;
  padding: 11px 12px;
  position: relative;
  background-color: rgba(239, 246, 255, 0.35);
}
.prod-tag {
  position: absolute;
  top: -9px;
  right: 10px;
  background: #2563eb;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}
.prod-name { font-size: 13px; font-weight: 700; color: #0f172a; }
.prod-meta { display: flex; justify-content: space-between; margin-top: 5px; font-size: 12px; color: #64748b; }
.prod-price { color: #059669; font-weight: 800; }
.sp-pane {
  background: #ffffff;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sp-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0; }
.sp-brand { display: flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 800; }
.sp-brand img { width: 20px; height: 20px; border-radius: 5px; }
.sp-pill { font-size: 10.5px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 8px; border-radius: 999px; }
.sp-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; background: #f1f5f9; padding: 3px; border-radius: 9px; font-size: 11.5px; font-weight: 700; text-align: center; }
.sp-tab { padding: 5px 0; border-radius: 7px; color: #64748b; }
.sp-tab.on { background: #fff; color: #2563eb; box-shadow: 0 1px 3px rgba(15,23,42,0.08); }
.sp-btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.sp-btn { text-align: center; padding: 8px 6px; border-radius: 9px; font-size: 11.5px; font-weight: 700; background: #2563eb; color: #fff; }
.sp-btn.sec { background: #f8fafc; color: #1e293b; border: 1px solid #cbd5e1; }
.sp-box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 9px 10px; background: #f8fafc; }
.sp-label { font-size: 10.5px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; }
.sp-field { display: flex; justify-content: space-between; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 7px; padding: 5px 8px; font-size: 11.5px; margin-bottom: 5px; }
.sp-field:last-child { margin-bottom: 0; }
.sp-attr { font-size: 10px; font-weight: 700; color: #2563eb; background: #eff6ff; padding: 2px 6px; border-radius: 5px; }
.sp-run { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #fff; text-align: center; padding: 10px; border-radius: 10px; font-size: 13px; font-weight: 800; }
.sp-stat { display: flex; justify-content: space-between; font-size: 11.5px; color: #475569; padding-top: 4px; }
.sp-stat strong { color: #059669; }
</style></head><body>
<div class="canvas slide1">
  <div>
    <div class="brand-pill"><img src="${iconDataUrl}" /> IPCrazy Web Scraper · Manifest V3</div>
    <h1>Point, Click & Scrape in <span class="accent">Chrome Side Panel</span></h1>
    <p class="lead">Auto-detect repeating lists and tables in one click, pick custom columns visually, paginate automatically, and export clean datasets — 100% free and local.</p>
    <div class="chips">
      <div class="chip">1-Click Auto-Detect</div>
      <div class="chip">Point & Click Picker</div>
      <div class="chip">4 Pagination Modes</div>
      <div class="chip">Built-in Proxy Rotation</div>
    </div>
  </div>
  <div class="card-shadow browser-mock">
    <div class="bm-bar">
      <div class="bm-dots"><span></span><span></span><span></span></div>
      <div class="bm-url mono">https://store.example.com/catalog?page=3</div>
    </div>
    <div class="bm-body">
      <div class="web-pane">
        <div class="web-title"><span>Public Catalog Results</span><span class="web-badge">24 rows matched</span></div>
        <div class="prod-card">
          <span class="prod-tag">Row #1</span>
          <div class="prod-name">Pro Mechanical Keyboard 75% Aluminum</div>
          <div class="prod-meta"><span>Rating: 4.9 (412)</span><span class="prod-price">$149.00</span></div>
        </div>
        <div class="prod-card">
          <span class="prod-tag">Row #2</span>
          <div class="prod-name">USB-C 4K Dual Monitor Dock 100W PD</div>
          <div class="prod-meta"><span>Rating: 4.8 (286)</span><span class="prod-price">$89.50</span></div>
        </div>
        <div class="prod-card">
          <span class="prod-tag">Row #3</span>
          <div class="prod-name">Ergonomic Vertical Wireless Mouse</div>
          <div class="prod-meta"><span>Rating: 4.7 (618)</span><span class="prod-price">$54.00</span></div>
        </div>
        <div class="prod-card">
          <span class="prod-tag">Row #4</span>
          <div class="prod-name">Noise-Cancelling Studio Desk Mic</div>
          <div class="prod-meta"><span>Rating: 4.9 (194)</span><span class="prod-price">$119.00</span></div>
        </div>
        <div class="prod-card">
          <span class="prod-tag">Row #5</span>
          <div class="prod-name">27" IPS 144Hz Calibrated Monitor</div>
          <div class="prod-meta"><span>Rating: 4.8 (531)</span><span class="prod-price">$299.00</span></div>
        </div>
      </div>
      <div class="sp-pane">
        <div class="sp-head">
          <div class="sp-brand"><img src="${iconDataUrl}" /> IPCrazy Scraper</div>
          <div class="sp-pill">● US Proxy</div>
        </div>
        <div class="sp-tabs">
          <div class="sp-tab on">Extract</div>
          <div class="sp-tab">Proxy (4)</div>
          <div class="sp-tab">Recipes</div>
        </div>
        <div class="sp-btn-row">
          <div class="sp-btn">✦ Auto-Detect</div>
          <div class="sp-btn sec">＋ Pick Field</div>
        </div>
        <div class="sp-box">
          <div class="sp-label">Detected Columns (4)</div>
          <div class="sp-field"><span><strong>title</strong> · h3.title</span><span class="sp-attr">text</span></div>
          <div class="sp-field"><span><strong>price</strong> · .price</span><span class="sp-attr">price</span></div>
          <div class="sp-field"><span><strong>rating</strong> · .stars</span><span class="sp-attr">text</span></div>
          <div class="sp-field"><span><strong>url</strong> · a.link</span><span class="sp-attr">href</span></div>
        </div>
        <div class="sp-box">
          <div class="sp-label">Pagination · Click Next</div>
          <div style="font-size:11.5px;color:#334155;display:flex;justify-content:space-between;">
            <span class="mono">a[rel="next"]</span>
            <span>Max <strong>10</strong> pages</span>
          </div>
          <div style="font-size:11px;color:#64748b;margin-top:5px;">Delay: 1.5–3.2s · Rotate IP every 2 pages</div>
        </div>
        <div class="sp-run">▶ Running · Page 3 / 10</div>
        <div class="sp-stat">
          <span>Extracted: <strong>72 rows</strong></span>
          <span>Dupes removed: 0</span>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>`;

const slide2Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.slide2 {
  display: grid;
  grid-template-columns: 0.92fr 1.08fr;
  align-items: center;
  padding: 0 68px;
  gap: 50px;
}
.bullets { margin-top: 26px; display: flex; flex-direction: column; gap: 13px; }
.bullet { display: flex; align-items: center; gap: 12px; font-size: 16.5px; font-weight: 600; color: #334155; }
.b-icon { width: 26px; height: 26px; border-radius: 8px; background: #eff6ff; color: #2563eb; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px; }
.proxy-card { padding: 26px 28px; display: flex; flex-direction: column; gap: 16px; }
.pc-head { display: flex; align-items: center; justify-content: space-between; }
.pc-title { font-size: 20px; font-weight: 800; }
.pc-live { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 6px 12px; border-radius: 999px; font-size: 12.5px; font-weight: 700; }
.pc-exit {
  background: linear-gradient(135deg, #0f172a, #1e293b);
  color: #f8fafc;
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pc-exit-ip { font-size: 18px; font-weight: 800; color: #fbbf24; }
.pc-exit-sub { font-size: 12.5px; color: #cbd5e1; margin-top: 4px; }
.pc-rotate-btn { background: #2563eb; color: #fff; padding: 8px 14px; border-radius: 9px; font-size: 12.5px; font-weight: 700; }
.pc-rule {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  padding: 12px 15px;
  font-size: 13.5px;
  font-weight: 700;
  color: #1e3a8a;
}
.pc-badge { background: #2563eb; color: #fff; padding: 4px 10px; border-radius: 999px; font-size: 12px; }
.pc-pool { display: flex; flex-direction: column; gap: 9px; }
.pc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  padding: 11px 14px;
  background: #fff;
}
.pc-row.on { border-color: #93c5fd; background: #f0f7ff; }
.pc-name { font-size: 13.5px; font-weight: 700; color: #0f172a; }
.pc-host { font-size: 12px; color: #64748b; margin-top: 2px; }
.pc-proto { font-size: 11px; font-weight: 800; padding: 4px 9px; border-radius: 7px; background: #f1f5f9; color: #334155; }
.pc-proto.on { background: #dcfce7; color: #166534; }
</style></head><body>
<div class="canvas slide2">
  <div>
    <div class="brand-pill"><img src="${iconDataUrl}" /> Built-In Proxy Engine</div>
    <h1>Multi-Region <span class="accent">Proxy Manager</span></h1>
    <p class="lead">Built-in HTTP(S) &amp; SOCKS5 proxy pool with silent 407 authentication — configure regional exits and scheduled session rotation for localized QA and public data workflows.</p>
    <div class="bullets">
      <div class="bullet"><span class="b-icon">✓</span> Auto-rotate dynamic session tokens or cycle pools</div>
      <div class="bullet"><span class="b-icon">✓</span> Silent 407 proxy auth via webRequestAuthProvider</div>
      <div class="bullet"><span class="b-icon">✓</span> Smart Paste bulk import & live exit IP check</div>
      <div class="bullet"><span class="b-icon">✓</span> Works with any proxy provider — zero sign-up</div>
    </div>
  </div>
  <div class="card-shadow proxy-card">
    <div class="pc-head">
      <div class="pc-title">Proxy Rotation Pool</div>
      <div class="pc-live">● Connected · 38 ms</div>
    </div>
    <div class="pc-exit">
      <div>
        <div class="pc-exit-ip mono">104.28.91.214</div>
        <div class="pc-exit-sub">Chicago, United States · Residential Exit</div>
      </div>
      <div class="pc-rotate-btn">↻ Rotate IP Now</div>
    </div>
    <div class="pc-rule">
      <span>Auto-Rotate IP During Multi-Page Scrape</span>
      <span class="pc-badge">Every 2 Pages</span>
    </div>
    <div class="pc-pool">
      <div class="pc-row on">
        <div>
          <div class="pc-name">US Dynamic Residential · Session Auto-Rotate</div>
          <div class="pc-host mono">http://user-country-us-session-k8m2q9@gate.ipcrazy.com:2000</div>
        </div>
        <div class="pc-proto on">✓ ACTIVE</div>
      </div>
      <div class="pc-row">
        <div>
          <div class="pc-name">DE Native Static ISP #1</div>
          <div class="pc-host mono">socks5://static.ipcrazy.com:6616 · Frankfurt, DE</div>
        </div>
        <div class="pc-proto">SOCKS5</div>
      </div>
      <div class="pc-row">
        <div>
          <div class="pc-name">JP Native Static ISP #2</div>
          <div class="pc-host mono">http://static.ipcrazy.com:6616 · Tokyo, JP</div>
        </div>
        <div class="pc-proto">HTTP</div>
      </div>
      <div class="pc-row">
        <div>
          <div class="pc-name">UK Standard Static ISP #3</div>
          <div class="pc-host mono">socks5://static.ipcrazy.com:6616 · London, GB</div>
        </div>
        <div class="pc-proto">SOCKS5</div>
      </div>
    </div>
  </div>
</div>
</body></html>`;

const slide3Html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
${baseCss}
.slide3 {
  padding: 50px 72px 0;
  display: flex;
  flex-direction: column;
}
.s3-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; }
.s3-head h1 { font-size: 44px; }
.s3-head .lead { margin-top: 10px; font-size: 17.5px; max-width: 720px; }
.s3-exports { display: flex; gap: 9px; flex-shrink: 0; }
.ex-btn { padding: 10px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 800; background: #2563eb; color: #fff; box-shadow: 0 6px 18px rgba(37,99,235,0.22); }
.ex-btn.alt { background: #fff; color: #0f172a; border: 1px solid #cbd5e1; box-shadow: 0 2px 8px rgba(15,23,42,0.05); }
.grid-mock {
  margin-top: 28px;
  height: 530px;
  display: grid;
  grid-template-columns: 290px 1fr;
  overflow: hidden;
}
.rcp-side {
  background: #f8fafc;
  border-right: 1px solid #e2e8f0;
  padding: 22px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rcp-h { font-size: 13px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
.rcp-item {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 13px;
}
.rcp-item.active { border-color: #93c5fd; background: #eff6ff; }
.rcp-name { font-size: 14px; font-weight: 800; color: #0f172a; }
.rcp-meta { font-size: 12px; color: #64748b; margin-top: 4px; }
.tbl-main { padding: 22px 26px; background: #fff; display: flex; flex-direction: column; }
.tbl-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.tbl-title { font-size: 18px; font-weight: 800; }
.tbl-pill { font-size: 12.5px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 5px 12px; border-radius: 999px; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-size: 12px; font-weight: 700; color: #64748b; padding: 10px 12px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
td { padding: 13px 12px; font-size: 13.5px; border-bottom: 1px solid #f1f5f9; color: #1e293b; }
.p-green { color: #059669; font-weight: 800; }
.u-blue { color: #2563eb; font-size: 12.5px; }
</style></head><body>
<div class="canvas slide3">
  <div class="s3-head">
    <div>
      <h1>Export Clean Data &amp; <span class="accent">Reuse JSON Recipes</span></h1>
      <p class="lead">Download UTF-8 BOM CSV (Excel CJK ready), JSON, Markdown tables, or copy TSV straight into Google Sheets. Save &amp; share scraping templates locally.</p>
    </div>
    <div class="s3-exports">
      <div class="ex-btn">⬇ CSV</div>
      <div class="ex-btn alt">⬇ JSON</div>
      <div class="ex-btn alt">📋 Copy TSV</div>
      <div class="ex-btn alt">MD Table</div>
    </div>
  </div>
  <div class="card-shadow grid-mock">
    <div class="rcp-side">
      <div class="rcp-h">Saved &amp; Starter Recipes</div>
      <div class="rcp-item active">
        <div class="rcp-name">Public Product Catalog</div>
        <div class="rcp-meta">4 fields · Click Next · Rotate / 2p</div>
      </div>
      <div class="rcp-item">
        <div class="rcp-name">Structured Articles &amp; Feeds</div>
        <div class="rcp-meta">3 fields · Click Next · Max 5p</div>
      </div>
      <div class="rcp-item">
        <div class="rcp-name">Directory &amp; Listing Cards</div>
        <div class="rcp-meta">3 fields · Infinite Scroll</div>
      </div>
      <div class="rcp-item">
        <div class="rcp-name">Generic HTML Table</div>
        <div class="rcp-meta">4 fields · URL Pattern {1..20}</div>
      </div>
    </div>
    <div class="tbl-main">
      <div class="tbl-top">
        <div class="tbl-title">Extracted Preview · 240 Deduplicated Rows</div>
        <div class="tbl-pill">100% Local Storage · Zero Cloud Upload</div>
      </div>
      <table>
        <thead>
          <tr><th>#</th><th>title</th><th>price</th><th>rating</th><th>url</th></tr>
        </thead>
        <tbody>
          <tr><td class="mono">1</td><td><strong>Pro Mechanical Keyboard 75%</strong></td><td class="p-green">$149.00</td><td>4.9 (412)</td><td class="u-blue mono">/p/mech-kb-75</td></tr>
          <tr><td class="mono">2</td><td><strong>USB-C 4K Dual Monitor Dock</strong></td><td class="p-green">$89.50</td><td>4.8 (286)</td><td class="u-blue mono">/p/usbc-dock-4k</td></tr>
          <tr><td class="mono">3</td><td><strong>Ergonomic Vertical Mouse</strong></td><td class="p-green">$54.00</td><td>4.7 (618)</td><td class="u-blue mono">/p/ergo-mouse</td></tr>
          <tr><td class="mono">4</td><td><strong>Studio Condenser Desk Mic</strong></td><td class="p-green">$119.00</td><td>4.9 (194)</td><td class="u-blue mono">/p/studio-mic</td></tr>
          <tr><td class="mono">5</td><td><strong>27" IPS 144Hz Monitor</strong></td><td class="p-green">$299.00</td><td>4.8 (531)</td><td class="u-blue mono">/p/ips-27-144</td></tr>
          <tr><td class="mono">6</td><td><strong>Thunderbolt 4 NVMe Enclosure</strong></td><td class="p-green">$69.00</td><td>4.8 (147)</td><td class="u-blue mono">/p/tb4-nvme</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
</body></html>`;

const promoSmallHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 440px;
  height: 280px;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: radial-gradient(circle at 15% 15%, #dbeafe 0%, #eff6ff 48%, #ffffff 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 24px;
  color: #0f172a;
}
.logo-wrap {
  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(37, 99, 235, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}
.logo-wrap img { width: 54px; height: 54px; border-radius: 12px; }
h1 { font-size: 25px; font-weight: 800; letter-spacing: -0.02em; }
p { margin-top: 7px; font-size: 13.5px; color: #475569; font-weight: 600; }
.badges { margin-top: 15px; display: flex; gap: 7px; }
.badge { background: #2563eb; color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
.badge.soft { background: #fff; color: #1d4ed8; border: 1px solid #bfdbfe; }
</style></head><body>
  <div class="logo-wrap"><img src="${iconDataUrl}" /></div>
  <h1>IPCrazy Web Scraper</h1>
  <p>No-Code Side Panel Scraper &amp; Proxy Rotation</p>
  <div class="badges">
    <span class="badge">Auto-Detect</span>
    <span class="badge soft">CSV / JSON</span>
    <span class="badge soft">Built-in Proxy</span>
  </div>
</body></html>`;

const jobs = [
  { name: 'slide-1-sidepanel.png', html: slide1Html, width: 1280, height: 800 },
  { name: 'slide-2-proxy-rotation.png', html: slide2Html, width: 1280, height: 800 },
  { name: 'slide-3-export-recipes.png', html: slide3Html, width: 1280, height: 800 },
  { name: 'promo-small-440x280.png', html: promoSmallHtml, width: 440, height: 280 },
];

const browser = findBrowser();
const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'ipcrazy-scraper-render-'));
try {
  for (const job of jobs) {
    const tmpHtml = path.join(outDir, `_tmp_${job.name}.html`);
    const outPath = path.join(outDir, job.name);
    fs.writeFileSync(tmpHtml, job.html, 'utf8');
    try {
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
          '--virtual-time-budget=2000',
          `--window-size=${job.width},${job.height}`,
          `--screenshot=${outPath}`,
          pathToFileURL(tmpHtml).href,
        ],
        { stdio: 'pipe', timeout: 30000 }
      );
      console.log('RENDERED', job.name, fs.statSync(outPath).size, 'bytes');
    } finally {
      if (fs.existsSync(tmpHtml)) fs.unlinkSync(tmpHtml);
    }
  }
} finally {
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}
