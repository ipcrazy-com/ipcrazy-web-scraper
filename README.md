# IPCrazy Web Scraper (Chrome Extension)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-2563eb.svg)](extension/manifest.json)

**Free, open-source Chrome Side Panel visual web scraper with 1-click list detection, point-and-click selectors, multi-page crawling, CSV/JSON/TSV/Markdown export, and built-in HTTP(S)/SOCKS5 proxy rotation.**

Built by [IPCrazy](https://ipcrazy.com/web-scraper) for public web data collection, e-commerce catalog research, SERP monitoring, and directory extraction. Works out of the box with **any** HTTP(S)/SOCKS5 proxy — no account required — and pairs seamlessly with [IPCrazy Dynamic Residential ($1.69/GB) & Static ISP Proxies](https://ipcrazy.com/pricing).

---

## Features

- **Chrome Side Panel Workspace**: Stays open alongside your active tab while you highlight elements, configure columns, and preview rows in real time.
- **1-Click Auto-Detect Lists & Tables**: Automatically scores repeating DOM containers (tables, product grids, listing cards, SERP entries) and lets you cycle through candidates with live highlighting.
- **Point-and-Click Selector Picker**: Click any page element to capture Text, Link (`href`), Image (`src`), cleaned Price, or HTML — or pick the Next-Page button (`Esc` cancels).
- **4 Pagination Modes**:
  1. **Single Page** — instant capture of the active view
  2. **Click Next Button** — automatic multi-page click-through
  3. **Infinite Scroll** — incremental scroll + lazy-load capture
  4. **URL Pattern Batch** — expands `https://example.com/list?page={1..10}` or newline URL lists
- **Built-in HTTP(S) & SOCKS5 Proxy Rotation**:
  - Smart Paste & bulk import (`http://user:pass@host:port#Label`, `host:port:user:pass`, `socks5://...`, cURL)
  - Automatic background `407` proxy authentication (zero Chrome login dialogs)
  - **Auto-rotate IP every N pages**: rotates dynamic session tokens (`-session-xxxx`) or cycles through your local proxy pool
  - Live 1-click Exit IP, geolocation, and latency check
- **Responsible Scraping Safeguards**: Randomized human-like delays, Pause / Resume / Stop controls, row deduplication, and automatic pause when a site presents a human verification challenge.
- **Multi-Format Export & Reusable Recipes**: Export UTF-8 BOM CSV (Excel CJK friendly), JSON, Markdown table, or copy TSV straight to Google Sheets/Excel. Save, import, and share JSON recipes (4 starter templates included).
- **100% Local & Private**: Zero remote code, zero analytics, zero cloud upload. All proxy credentials, recipes, and scraped rows stay in `chrome.storage.local`.

---

## Quick Install (30 Seconds — Load Unpacked)

1. Download the latest `ipcrazy-web-scraper-v1.0.0.zip` from [GitHub Releases](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest) or [ipcrazy.com/web-scraper](https://ipcrazy.com/web-scraper) and unzip it.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the extracted folder (containing `manifest.json`).
5. Pin **IPCrazy Web Scraper** in the Chrome toolbar and click its icon to open the Side Panel.

---

## Development & Build

Requires Node.js 20+. Zero external npm dependencies.

```bash
# Run unit & manifest compliance tests
npm test

# Build deterministic Chrome Web Store ZIP (dist/ipcrazy-web-scraper-v1.0.0.zip)
npm run build:zip

# Render Chrome Web Store 1280x800 & 440x280 marketing assets
npm run render:assets
```

---

## Automated GitHub → Chrome Web Store Sync

Pushing a version tag (`v1.0.1`) runs `.github/workflows/release.yml`, which:
1. Executes `npm test` and syntax-checks every JS file under `extension/src/`.
2. Verifies the tag matches `extension/manifest.json`.
3. Builds a deterministic ZIP + `SHA256SUMS.txt` and publishes a GitHub Release.
4. Automatically uploads and submits the package to Chrome Web Store when `CWS_EXTENSION_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, and `CWS_REFRESH_TOKEN` repository secrets are configured.

---

## Compliance Notice

IPCrazy Web Scraper is designed strictly for public web data extraction and authorized testing. Please respect target websites' Terms of Service, rate limits, and applicable laws. The extension never attempts to bypass CAPTCHAs or access controls; when a verification prompt is detected, crawling pauses automatically for the user.

## License

[MIT](LICENSE) © IPCrazy
