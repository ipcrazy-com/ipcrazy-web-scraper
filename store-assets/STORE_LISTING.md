# Chrome Web Store Listing & Submission Kit — IPCrazy Web Scraper

Ready-to-paste copy and permission justifications for uploading `dist/ipcrazy-web-scraper-v1.0.1.zip` (`66.4 KB`, SHA-256 `c58ef19539f99c938c73aa6c84057de08ee8b75ad81fe5f4696944c32679818c`, verified with `npm test` 8/8 passing) to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). See `store-assets/catalog-sample-recipe.json` for an illustrative recipe JSON schema.

---

## 1. Store Listing Fields

- **Name**: `IPCrazy Web Scraper — No-Code & Proxy`
- **Short Summary (max 132 chars)**:
  > No-code Chrome Side Panel web scraper with auto list detection, pagination, CSV/JSON export & built-in HTTP(S)/SOCKS5 proxy.
- **Category**: `Tools` (or `Developer Tools`)
- **Official URL**: `https://ipcrazy.com/web-scraper`
- **Homepage URL**: `https://ipcrazy.com/web-scraper`
- **Support URL**: `https://docs.ipcrazy.com`
- **Contact Email**: `hi@ipcrazy.com`
- **Privacy Policy URL**: `https://ipcrazy.com/privacy-policy`

---

## 2. Full Description (English)

Extract structured public web data from any page in seconds — directly from the Chrome Side Panel, with built-in HTTP(S)/SOCKS5 proxy management and automatic per-page IP rotation.

Unlike basic local extractors that lack proxy profile controls for localized QA, **IPCrazy Web Scraper** combines a visual point-and-click extractor with a full Manifest V3 HTTP(S)/SOCKS5 proxy profile manager — 100% free, no account required, and zero cloud lock-in.

### Key Features

• **1-Click Auto-Detect Lists & Tables**: Automatically detects repeating cards, product grids, search results, directories, and HTML tables on the active tab, with instant candidate cycling and live row highlighting.
• **Visual Point-and-Click Selector Picker**: Click any element on the page to add custom columns (Text, Link URL, Image Src, Price, or Inner HTML) or designate the "Next Page" button — press `Esc` at any time to cancel.
• **4 Flexible Pagination & Crawl Modes**:
  – Single Page instant extraction
  – Click "Next" Button across multiple pages
  – Infinite Scroll / Lazy Load
  – URL Pattern Batch (`https://example.com/list?page={1..10}` or explicit URL lists)
• **Smart Pacing & Responsible Safeguards**: Configurable randomized delays between pages, live Pause / Resume / Stop controls, automatic deduplication, and automatic pause if a target site displays a human verification prompt (so you stay in full control).
• **Built-in HTTP(S) & SOCKS5 Proxy Rotation**:
  – Paste any proxy string (`http://user:pass@host:port#Label`, `host:port:user:pass`, `socks5://...`, or bulk lists) for instant smart parsing.
  – Automatic `407` proxy authentication handling in the background — zero repeated Chrome credential popups.
  – **Auto-rotate IP every N pages**: Automatically rotates dynamic residential session tokens (e.g. `-session-xxxx`) or cycles through your local proxy pool during multi-page scrapes.
  – Live 1-click exit IP and latency verification.
• **Multi-Format Export**: Download RFC 4180 CSV (with UTF-8 BOM for clean Excel CJK support), JSON, Markdown table, or copy TSV directly into Excel and Google Sheets.
• **Reusable JSON Recipes**: Save, load, import, and export extraction recipes — includes 4 generic starter templates (HTML Table, Public Product Catalog, Structured Articles & Feeds, Directory Cards).
• **Lawful-Use Safeguards & 100% Local Privacy**: Includes a built-in lawful-use notice for public/authorized data only. Extracted preview rows stay strictly in local Side Panel memory until cleared or the panel closes; saved recipes, bypass lists, last exit-IP check result (from user-triggered `https://ipcrazy.com/api/v1/ip`), and proxy profiles remain strictly inside `chrome.storage.local` (with active auth credentials also cached in `chrome.storage.session`) on your device. No telemetry, no remote code, no extracted data uploaded to external servers.

---

## 3. Privacy & Permission Justifications (for Chrome Web Store Review Form)

- **Single Purpose Description**:
  > Visually extract structured public data (tables, lists, and custom fields) from the active browser tab via Chrome's Side Panel, export it to CSV/JSON/TSV/Markdown, and optionally route scraping requests through user-configured HTTP/HTTPS/SOCKS5 proxies with automatic authentication and rotation.

- **`sidePanel` permission justification**:
  > Required to display the persistent visual scraper workspace alongside the active web page so users can highlight elements, configure fields, monitor extraction progress, and preview extracted rows without losing page focus.

- **`activeTab`, `tabs`, and `scripting` permissions justification**:
  > Required to inject the local, self-contained DOM inspection script (`src/content/scraper-agent.js`) strictly on demand when the user initiates Auto-Detect, Pick Element, or Start Extraction, and to navigate or observe tab load completion during user-initiated multi-page pagination.

- **`storage` permission justification**:
  > Required to save user-created scraping recipes, proxy profiles, bypass lists, last exit-IP check result, and UI preferences locally in `chrome.storage.local`, and cache active proxy credentials in `chrome.storage.session`.

- **`proxy` permission justification**:
  > Required to apply and clear `chrome.proxy.settings` (`fixed_servers` / `direct`) when the user enables or rotates a configured HTTP/HTTPS/SOCKS5 proxy inside the Proxy tab.

- **`webRequest` & `webRequestAuthProvider` justification**:
  > Required to listen to `chrome.webRequest.onAuthRequired` (`asyncBlocking`) solely for `details.isProxy === true` challenges so authenticated HTTP/HTTPS proxies work smoothly without repeated browser login dialogs.

- **Host permissions (`<all_urls>`) justification**:
  > Required so the user can extract public web data on any website they choose to visit, and so Manifest V3 `chrome.webRequest.onAuthRequired` can answer `407 Proxy Authentication Required` challenges when routing through authenticated HTTP/HTTPS proxies. No content scripts are statically injected across sites; DOM inspection runs only on the user's explicit click.

- **Remote code**: `No, I am not using remote code.` (100% self-contained ES modules packaged inside the extension ZIP.)

- **Data Usage Disclosure**:
  - Check **Authentication information** (proxy username/password stored locally in `chrome.storage.local` and cached in `chrome.storage.session` on the user's device, used solely to authenticate the user's chosen proxy server).
  - Check **Website content** (read locally in the user's browser solely when the user triggers extraction, displayed in the Side Panel, and exported locally at the user's request — never transmitted to external servers).
  - Certify all 3 Limited Use statements.

---

## 4. Graphic Assets Included in `store-assets/`

| Asset | File | Dimensions |
| --- | --- | --- |
| Store Icon | `extension/icons/icon128.png` | 128 × 128 PNG |
| Screenshot 1 | `store-assets/slide-1-sidepanel.png` | 1280 × 800 PNG |
| Screenshot 2 | `store-assets/slide-2-proxy-rotation.png` | 1280 × 800 PNG |
| Screenshot 3 | `store-assets/slide-3-export-recipes.png` | 1280 × 800 PNG |
| Small Promo Tile | `store-assets/promo-small-440x280.png` | 440 × 280 PNG |
