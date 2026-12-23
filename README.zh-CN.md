<div align="center">

<a href="https://crazyscraper.com">
  <img src="store-assets/icon-512.png" alt="CrazyScraper Logo" width="96" height="96" />
</a>

<h1>CrazyScraper <sub>by IPCrazy</sub></h1>

<p>
  <strong>免费开源的 Chrome 侧边栏可视化网页爬虫插件：一键自动探测列表与表格、点选字段、4 种自动翻页、CSV/JSON/TSV 导出，并内置 HTTP(S)/SOCKS5 代理池与每 N 页自动换 IP。</strong>
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml">
    <img src="https://img.shields.io/badge/Chrome%20商店-免费一键安装-2563eb?style=flat-square&logo=googlechrome&logoColor=white" alt="前往 Chrome 商店免费安装" />
  </a>
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest">
    <img src="https://img.shields.io/badge/版本-v1.0.1-4F8DFF?style=flat-square" alt="版本 v1.0.1" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/开源协议-MIT-10b981?style=flat-square" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/外部依赖-零依赖-0f172a?style=flat-square" alt="零依赖" />
  <img src="https://img.shields.io/badge/多语言-8%20国语言-f2b33d?style=flat-square" alt="8 国语言" />
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml"><strong>前往 Chrome 商店安装</strong></a>
  &nbsp;·&nbsp;
  <a href="https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip"><strong>离线 ZIP（v1.0.1）</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest"><strong>GitHub Releases</strong></a>
  &nbsp;·&nbsp;
  <a href="https://ipcrazy.com/zh/web-scraper"><strong>中文教程页</strong></a>
</p>

<p>
  <a href="README.md">English</a>
  &nbsp;·&nbsp;
  <strong><a href="README.zh-CN.md">简体中文</a></strong>
  &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
  &nbsp;·&nbsp;
  <a href="README.ru.md">Русский</a>
</p>

<br />

<a href="https://ipcrazy.com/zh/web-scraper">
  <img src="store-assets/slide-1-sidepanel.png" alt="CrazyScraper Chrome 侧边栏可视化网页采集" width="100%" />
</a>

</div>

---

## 30 秒操作演示（示例：公开商品目录提取）

以公开示例商品目录页（`catalog.example.com/hardware`）为例，**5 步零代码完成结构化提取与本地导出**：

<p align="center">
  <img src="store-assets/demo-catalog.gif" alt="CrazyScraper 公开商品目录 5 步操作演示" width="100%" />
</p>

1. **打开公开目录页 & 唤出侧边栏**：浏览器打开需要整理的公开表格或商品目录页，点击右上角 **CrazyScraper** 图标展开右侧面板。
2. **点击「`✦ Auto-Detect` 自动探测」**：页面重复的商品卡片行会亮起蓝色虚线锁定框与 `Row #1`~`Row #50` 角标。
3. **点选所需字段（「`＋ Pick Field`」）**：在网页上依次点选标题、价格等公开字段，右侧实时生成结构化字段列表（按 `Esc` 随时退出点选）。
4. **选翻页模式并开始提取（「`▶ Start Extraction`」）**：按需选择下一页、滚动或 URL 模板，并可在 `Proxy` 页配置海外多地区代理会话，在侧边栏实时预览结果。
5. **一键导出表格（「`⬇ CSV`」/「`📋 Copy TSV`」）**：导出带 UTF-8 BOM 的 `catalog-sample.csv`，Excel 双击打开中文零乱码，或一键复制直接粘贴到飞书表格 / Google Sheets。

> **示例规则结构**：[`store-assets/catalog-sample-recipe.json`](store-assets/catalog-sample-recipe.json) 为对应上方虚构示例页（`catalog.example.com`）的 JSON 模板结构示意，可在 **Recipes（规则）** 标签页导入查看字段格式，并按您的公开目标页结构调整使用。

---

## 为什么选择 CrazyScraper？

传统轻量浏览器采集插件大多**没有内置代理管理能力**，做多地区本地化 QA 或公开目录整理时需要额外折腾独立代理插件或付费云端订阅。

**CrazyScraper** 将「可视化零代码采数」与「Manifest V3 HTTP(S)/SOCKS5 代理自动轮换」原生整合进 Chrome 侧边栏——**永久免费开源、免注册登录、零云端配额限制、100% 本地存储**。

| 核心能力 | 常见免费本地爬虫插件 | **CrazyScraper（MIT 开源）** |
| :--- | :---: | :---: |
| Chrome 侧边栏常驻工作区 | 弹窗 / DevTools | **原生 Side Panel 侧边栏** |
| 一键自动探测列表/表格 + 候选区域切换 | 部分支持 | **内置支持** |
| 可视化点选字段与翻页按钮（`Esc` 取消） | 支持 | **内置支持** |
| 4 种翻页模式（单页 / 下一页 / 滚动 / URL 模板） | 部分支持 | **4 种全支持** |
| **内置 HTTP(S) & SOCKS5 代理池** | 无 | **内置支持** |
| **多页采集时每 N 页自动换 IP**（动态会话 / 静态池） | 无 | **内置支持** |
| **后台静默响应 `407` 代理鉴权**（告别登录弹窗） | 无 | **内置支持** |
| UTF-8 BOM CSV（Excel 中文零乱码）/ JSON / TSV / MD | 部分支持 | **4 种全支持** |
| 纯本地隐私存储（零埋点 / 零上传） | 视插件而定 | **100% 本地** |

---

## 核心功能一览

### 1. 内置 HTTP(S) / SOCKS5 代理池与每 N 页自动换 IP

<p align="center">
  <img src="store-assets/slide-2-proxy-rotation.png" alt="内置 HTTP(S)/SOCKS5 代理轮换池" width="100%" />
</p>

支持**任意**第三方 HTTP / HTTPS / SOCKS5 代理（也可直连不挂代理），无需账号登录即可使用：

- **智能粘贴批量导入**：直接粘贴 `http://user:pass@host:port#备注`、`socks5://...`、`host:port:user:pass` 或 `cURL` 命令，自动解析去重。
- **后台自动 `407` 账密认证**：基于 Manifest V3 `webRequestAuthProvider` 自动应答代理认证，不反复弹出 Chrome 账密窗口。
- **每 N 页自动换 IP**：动态住宅代理自动刷新 `-session-xxxx` / `_sid_xxxx` 会话参数分配新出口；多条静态代理按轮询顺序自动切换。
- **一键检测出口 IP**：主动点击后调用 `https://ipcrazy.com/api/v1/ip` 实时查看当前出口 IP 与延迟，并将最近一次结果（IP、延迟与时间戳）缓存在本机。

### 2. 多格式干净导出与可复用 JSON Recipe

<p align="center">
  <img src="store-assets/slide-3-export-recipes.png" alt="CSV/JSON/TSV/Markdown 导出与 Recipe 规则" width="100%" />
</p>

- **Excel 友好 CSV**：自动带 UTF-8 BOM，中文/日文/韩文双击打开零乱码。
- **一键复制 TSV**：直接粘贴到 Excel、飞书表格、Google Sheets。
- **4 套通用开箱模板**：HTML 表格、公开商品目录、文章与信息流、目录列表卡片，支持保存与导入导出 JSON 规则。
- **合规防护**：首次运行提示合规声明，支持随机延迟、暂停/继续/停止、行去重，遇到目标站验证自动暂停，不提供任何绕过人机校验或访问控制的功能。

---

## 30 秒本地直装指南（Chrome / Edge / Brave / Arc）

> 插件已上架 Chrome 官方应用商店（扩展 ID：`iejjnppfcpbajocdddbdemfamkpeipml`），也可直接下载同源码打包的 v1.0.1 离线 ZIP：

1. 下载 [`ipcrazy-web-scraper-v1.0.1.zip`](https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip)（或从 [GitHub Releases](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest) 下载）并解压到电脑固定文件夹。
2. 浏览器地址栏打开 `chrome://extensions/`（Edge 打开 `edge://extensions/`）。
3. 开启右上角 **开发者模式（Developer mode）**。
4. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选中包含 `manifest.json` 的文件夹。
5. 将 **CrazyScraper** 固定到工具栏，点击图标即可唤出侧边栏开始采集。

```text
安装包：ipcrazy-web-scraper-v1.0.1.zip（66.4 KB）
SHA-256: c58ef19539f99c938c73aa6c84057de08ee8b75ad81fe5f4696944c32679818c
```

## 本地隐私与开发校验

- **纯本地留存**：提取预览行仅暂存于本机侧边栏内存（手动清空或关闭侧边栏后销毁）；保存的规则、白名单、最近一次出口 IP 检测结果及代理档案（含凭证）存储在 `chrome.storage.local`（当前启用凭证同步缓存于 `chrome.storage.session`），提取内容不上传服务器。
- **自动化测试**：仓库内置 `npm test`（8/8 单元测试与合规红线校验全部通过）及跨平台确定性 ZIP 打包脚本 `npm run build:zip`。

## 合规声明

CrazyScraper 仅面向公开非个人网页数据结构化提取与已获授权的研发/本地化 QA 测试场景。使用本插件时，请严格遵守目标站点服务条款、`robots.txt` 规则、访问频率限制以及适用法律法规（包括 GDPR 与《个人信息保护法》），不得未经授权采集登录态私密数据或绕过访问控制。详见 [IPCrazy 可接受使用规范](https://ipcrazy.com/zh/docs/acceptable-use)、[用户协议](https://ipcrazy.com/zh/terms-of-service) 与 [隐私政策](https://ipcrazy.com/zh/privacy-policy)。

---

## 搭配 IPCrazy 代理生态

- **动态住宅代理**（220+ 国家地区，`$1.69/GB`，`$1` 起充）与 **不限流量原生静态 ISP** → [ipcrazy.com/zh/pricing](https://ipcrazy.com/zh/pricing)
- **IPCrazy Proxy 代理切换插件**（Manifest V3 一键切换 + 407 自动鉴权）→ [Chrome 应用商店](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)
- **IPCrazy Agent MCP & Skill**（`@ipcrazy/mcp-server`）→ [ipcrazy-com/ipcrazy-mcp-server](https://github.com/ipcrazy-com/ipcrazy-mcp-server)
- **产品文档** → [docs.ipcrazy.com/cn](https://docs.ipcrazy.com/cn)

## 开源协议

[MIT](LICENSE) © [IPCrazy](https://ipcrazy.com)
