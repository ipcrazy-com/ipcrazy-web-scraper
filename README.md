<div align="center">

<a href="https://crazyscraper.com">
  <img src="store-assets/icon-512.png" alt="CrazyScraper Logo" width="96" height="96" />
</a>

<h1>CrazyScraper <sub>by IPCrazy</sub></h1>

<p>
  <strong>Free, open-source Chrome Side Panel visual web scraper with 1-click list detection, pagination, CSV/JSON/TSV export, and built-in HTTP(S)/SOCKS5 proxy rotation.</strong>
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml">
    <img src="https://img.shields.io/badge/Chrome%20Web%20Store-Install%20Free-2563eb?style=flat-square&logo=googlechrome&logoColor=white" alt="Install on Chrome Web Store" />
  </a>
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest">
    <img src="https://img.shields.io/badge/version-v1.0.1-4F8DFF?style=flat-square" alt="Version v1.0.1" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/dependencies-zero-0f172a?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/i18n-8%20languages-f2b33d?style=flat-square" alt="8 Languages" />
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml"><strong>Add to Chrome (Chrome Web Store)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip"><strong>Offline ZIP (v1.0.1)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest"><strong>GitHub Releases</strong></a>
  &nbsp;·&nbsp;
  <a href="https://crazyscraper.com"><strong>Docs</strong></a>
</p>

<p>
  <strong><a href="README.md">English</a></strong>
  &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
  &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
  &nbsp;·&nbsp;
  <a href="README.ru.md">Русский</a>
</p>

<br />

<a href="https://crazyscraper.com">
  <img src="store-assets/slide-1-sidepanel.png" alt="CrazyScraper Chrome Side Panel Visual Extractor" width="100%" />
</a>

</div>

---

## Live 30-Second Walkthrough (Public Product Catalog Demo)

See how **CrazyScraper** extracts a 50-row public product catalog (`catalog.example.com/hardware`) in **5 clicks — zero code**:

<p align="center">
  <img src="store-assets/demo-catalog.gif" alt="CrazyScraper 5-Step Walkthrough on Public Product Catalog Demo" width="100%" />
</p>

1. **Open a public page & launch Side Panel**: Navigate to any public list, catalog, or table page (e.g. `https://catalog.example.com/hardware?page=1`) and click the **CrazyScraper** icon in your Chrome toolbar.
2. **1-Click `✦ Auto-Detect`**: CrazyScraper highlights repeating product cards (`Row #1`…`Row #50`) with dashed blue borders.
3. **Point-and-Click Fields (`＋ Pick Field`)**: Click elements on the page (such as product title and price) to add columns visually — press `Esc` anytime to cancel.
4. **Pick Pagination & Run (`▶ Start Extraction`)**: Choose **Click Next** (or Infinite Scroll / URL Pattern), optionally enable **Proxy Session Rotation** for multi-region QA, and extract rows into the live preview table.
5. **1-Click Export (`⬇ CSV` / `⬇ JSON` / `📋 Copy TSV`)**: Download Excel-ready UTF-8 BOM CSV (`catalog-sample.csv`) with clean CJK support.

> **Illustrative sample recipe**: [`store-assets/catalog-sample-recipe.json`](store-assets/catalog-sample-recipe.json) shows the JSON schema corresponding to the synthetic `catalog.example.com` demo above (import it in the **Recipes** tab to inspect or adapt the schema for your own public pages).

---

## Why CrazyScraper?

Most lightweight local browser extractors have **no built-in proxy profile manager** — teams running localized QA or multi-region public catalog checks have to juggle separate proxy extensions or pay for cloud scraping plans.

**CrazyScraper** puts a visual no-code scraper and a full Manifest V3 HTTP(S)/SOCKS5 proxy rotation engine together inside Chrome's native **Side Panel** — **100% free, zero sign-up, zero cloud lock-in, and 100% local storage**.

| Capability | Ordinary Local Scrapers | **CrazyScraper (MIT)** |
| :--- | :---: | :---: |
| Chrome Side Panel visual workspace | Popup / DevTools | **Persistent Side Panel** |
| 1-click Auto-Detect lists & tables + candidate cycling | Partial | **Included** |
| Point-and-Click field & Next-button picker (`Esc` cancel) | Included | **Included** |
| 4 pagination modes (Single / Next / Scroll / URL `{1..N}`) | Partial | **All 4 Included** |
| **Built-in HTTP(S) & SOCKS5 proxy rotation pool** | No | **Included** |
| **Auto-rotate IP every N pages** (session token or pool) | No | **Included** |
| **Silent background `407` proxy auth** (zero popups) | No | **Included** |
| UTF-8 BOM CSV (Excel CJK safe), JSON, TSV, Markdown | Partial | **All 4 Included** |
| Local-only privacy (zero telemetry / zero cloud upload) | Varies | **100% Local** |

---

## Feature Showcase

### 1. Visual Side Panel Extraction & 4 Crawl Modes

Click the toolbar icon to open CrazyScraper beside your active tab — no window switching, no DevTools clutter:

- **1-Click Auto-Detect**: Automatically scores repeating DOM containers (HTML tables, e-commerce product grids, search results, directory cards) with live dashed row highlights and instant candidate cycling.
- **Point-and-Click Field Picker**: Click any element to capture **Text**, **Link (`href`)**, **Image (`src`)**, **Cleaned Price**, or **Inner HTML** — or pick the Next-Page button visually.
- **4 Pagination & Batch Modes**:
  - `Single Page` — instant extraction of the current view
  - `Click Next Button` — automated multi-page click-through
  - `Infinite Scroll` — incremental scroll + lazy-load capture
  - `URL Pattern Batch` — expands ranges like `https://example.com/list?page={1..10}` or `{0..100:20}` and explicit newline URL lists
- **Responsible Pacing & Safeguards**: Configurable randomized human-like delays, live **Pause / Resume / Stop**, row deduplication, and **automatic pause** whenever a website presents a human verification challenge (CrazyScraper never attempts to bypass CAPTCHAs).

---

### 2. Built-In HTTP(S) & SOCKS5 Proxy Pool + Auto-Rotate Every N Pages

<p align="center">
  <img src="store-assets/slide-2-proxy-rotation.png" alt="Built-in HTTP(S) and SOCKS5 Proxy Rotation Pool" width="100%" />
</p>

Works out of the box with **any** HTTP, HTTPS, or SOCKS5 proxy provider (or direct with no proxy) — no account required:

- **Smart Paste & Bulk Import**: Paste single strings or multi-line lists in virtually any common format:
  ```text
  http://user-country-us-session-a1b2c3:pass@gate.ipcrazy.com:2000#US-Residential
  socks5://user:pass@static.ipcrazy.com:6616#DE-Native-ISP
  static.ipcrazy.com:6616:user:pass
  curl -x http://user:pass@host:port https://example.com
  ```
- **Silent `407` Proxy Authentication**: Powered by Manifest V3 `webRequestAuthProvider` with built-in retry-loop protection so Chrome never interrupts your scrape with repeated login prompts.
- **Auto-Rotate IP Every N Pages**:
  - **Dynamic Residential gateways**: Automatically mutates session parameters (`-session-xxxx`, `_sid_xxxx`, `session:xxxx`) every N pages for a fresh exit IP.
  - **Static proxy lists**: Automatically cycles round-robin through your imported pool.
- **Live 1-Click Exit IP Check**: Verify your active exit IP and latency before running multi-page jobs.

---

### 3. Clean Multi-Format Export & Reusable JSON Recipes

<p align="center">
  <img src="store-assets/slide-3-export-recipes.png" alt="Export Clean CSV JSON TSV Markdown and Reusable Recipes" width="100%" />
</p>

- **UTF-8 BOM CSV (RFC 4180)**: Opens cleanly in Microsoft Excel with zero garbled CJK or accented characters.
- **JSON & Markdown Table**: Ready for data pipelines, LLMs, and documentation.
- **1-Click Copy TSV**: Paste directly into Google Sheets, Excel, or Lark/Feishu Sheets.
- **Reusable JSON Recipes**: Save, load, import, and share scraping templates locally — ships with **4 built-in generic starter recipes**:
  1. `Generic HTML Table`
  2. `Public Product Catalog`
  3. `Structured Articles & Feeds`
  4. `Directory & Listing Cards`

<details>
<summary><strong>Example Recipe JSON format (click to expand)</strong></summary>

```json
{
  "name": "E-Commerce Product Grid",
  "domain": "store.example.com",
  "rowSelector": ".product-card, li.product",
  "fields": [
    { "name": "title", "selector": "h2, h3, .product-title", "attr": "text" },
    { "name": "price", "selector": ".price", "attr": "price" },
    { "name": "url", "selector": "a[href]", "attr": "href" },
    { "name": "image", "selector": "img", "attr": "src" }
  ],
  "mode": "next_button",
  "nextSelector": "a[rel=\"next\"], .pagination__next",
  "maxPages": 10,
  "delayMinMs": 1500,
  "delayMaxMs": 3200,
  "dedupe": true
}
```

</details>

---

## 30-Second Local Install (Chrome / Edge / Brave / Arc)

> Chrome Web Store listing (`iejjnppfcpbajocdddbdemfamkpeipml`) is live on the Chrome Web Store, and you can also install the exact identical v1.0.1 ZIP locally in 30 seconds:

1. **Download & unzip** [`ipcrazy-web-scraper-v1.0.1.zip`](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest) (or [fast direct mirror on ipcrazy.com](https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip)) into a permanent folder on your computer.
2. Open `chrome://extensions/` in Chrome (or `edge://extensions/` in Edge / `brave://extensions/` in Brave).
3. Toggle **Developer mode** ON (top-right corner).
4. Click **Load unpacked** (top-left corner) and select the extracted folder containing `manifest.json`.
5. Pin **CrazyScraper** in your toolbar and click its icon to launch the Side Panel.

```text
File:    ipcrazy-web-scraper-v1.0.1.zip (66.4 KB)
SHA-256: c58ef19539f99c938c73aa6c84057de08ee8b75ad81fe5f4696944c32679818c
```

---

## Privacy & Architecture

- **100% Self-Contained MV3**: Zero external npm packages, zero remote scripts, zero obfuscated code.
- **Local-Only Storage**: Extracted preview rows stay strictly in local Side Panel memory until cleared or the panel closes; saved recipes, proxy profiles (including configured proxy credentials), bypass lists, and your last exit-IP check result (IP, latency, and timestamp from `https://ipcrazy.com/api/v1/ip`) live locally in `chrome.storage.local` (with active auth credentials also cached in `chrome.storage.session`) on your device — extracted content is never uploaded to IPCrazy servers.
- **On-Demand DOM Injection**: `extension/src/content/scraper-agent.js` is injected only when you explicitly click Auto-Detect, Pick Element, or Start Extraction — never statically across browsing tabs.
- **8-Language Store Metadata**: `en`, `zh_CN`, `ja`, `ko`, `es`, `de`, `fr`, `pt_BR`.

---

## Development & Build

Requires **Node.js 20+**. Zero third-party dependencies.

```bash
# Run unit & manifest compliance tests (8/8 tests)
npm test

# Build deterministic Chrome Web Store ZIP (dist/ipcrazy-web-scraper-v1.0.1.zip)
npm run build:zip

# Regenerate supersampled icons from vector source
node scripts/generate-icons.mjs

# Re-render Chrome Web Store 1280x800 & 440x280 marketing visuals
npm run render:assets
```

Pushing a semver tag (`v1.0.1`) runs [`.github/workflows/release.yml`](.github/workflows/release.yml) to verify tests & syntax, publish a deterministic ZIP + `SHA256SUMS.txt` on GitHub Releases, and automatically sync to Chrome Web Store (`iejjnppfcpbajocdddbdemfamkpeipml`).

---

## Part of the IPCrazy Ecosystem

Need clean, high-purity residential or static ISP IPs to pair with CrazyScraper?

- **Dynamic Residential Proxies** (220+ countries, `$1.69/GB`, `$1` min top-up) & **Unmetered Static Native ISP Proxies** → [ipcrazy.com](https://ipcrazy.com/pricing)
- **IPCrazy Proxy Switcher** (1-click Manifest V3 Chrome proxy switcher, auto 407 auth) → [Chrome Web Store](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)
- **IPCrazy Agent MCP & Skill** (`@ipcrazy/mcp-server` for Claude Code / Codex / Cursor) → [ipcrazy-com/ipcrazy-mcp-server](https://github.com/ipcrazy-com/ipcrazy-mcp-server)
- **Documentation** → [docs.ipcrazy.com](https://docs.ipcrazy.com)

---

## Compliance Notice

CrazyScraper is designed strictly for public, non-personal web data extraction and authorized QA/localization research. Users are solely responsible for complying with applicable laws (including GDPR and PIPL), target website Terms of Service, `robots.txt` directives, and rate limits. Do not extract login-gated or private personal data without authorization. The extension never attempts to bypass CAPTCHAs or access controls; extraction pauses automatically whenever verification is detected. See the [IPCrazy Acceptable Use Policy](https://ipcrazy.com/docs/acceptable-use), [Terms of Service](https://ipcrazy.com/terms-of-service), and [Privacy Policy](https://ipcrazy.com/privacy-policy).

## License

[MIT](LICENSE) © [IPCrazy](https://ipcrazy.com)
