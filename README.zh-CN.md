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
    <img src="https://img.shields.io/badge/版本-v1.0.0-4F8DFF?style=flat-square" alt="版本 v1.0.0" />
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
  <a href="https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.0.zip"><strong>离线 ZIP（v1.0.0）</strong></a>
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

## 30 秒真实操作录屏演示（实战案例：一键爬取汽车之家销量榜）

以真实页面 [`https://www.autohome.com.cn/rank/1`](https://www.autohome.com.cn/rank/1)（无限滚动 50 条车系月销榜）为例，**5 步零代码完成全流程采集与导出**：

<p align="center">
  <img src="store-assets/demo-autohome.gif" alt="CrazyScraper 爬取汽车之家销量榜 5 步实操演示" width="100%" />
</p>

1. **打开目标榜单 & 唤出侧边栏**：浏览器打开 `https://www.autohome.com.cn/rank/1`，点击右上角 **CrazyScraper** 图标展开右侧面板。
2. **点击「`✦ Auto-Detect` 自动探测」**：页面 50 条车系榜单瞬间亮起蓝色虚线锁定框与 `Row #1`~`Row #50` 角标。
3. **点选所需字段（「`＋ Pick Field`」）**：鼠标在网页上依次轻点「星愿」（添加 `model` 车型列）和「58527」（添加 `sales` 销量列），右侧实时生成结构化字段列表（按 `Esc` 随时退出点选）。
4. **选翻页模式并开始采集（「`▶ Start Extraction`」）**：榜单属于下拉加载，选 `Infinite Scroll` 无限滚动（大批量采集可在 `Proxy` 页开启内置代理每 N 页自动换 IP），秒级抓出 50 条真实榜单并在侧边栏实时预览。
5. **一键导出表格（「`⬇ CSV`」/「`📋 Copy TSV`」）**：导出带 UTF-8 BOM 的 `autohome-sales-rank.csv`，Excel 双击打开中文零乱码，或一键复制直接粘贴到飞书表格 / Google Sheets。

> **懒人一键复现**：直接在插件的 **Recipes（规则）** 标签页导入现成模板 [`store-assets/autohome-rank-recipe.json`](store-assets/autohome-rank-recipe.json)，打开汽车之家销量榜点一下即可开爬。

---

## 为什么选择 CrazyScraper？

传统免费浏览器爬虫插件大多**没有内置代理管理能力**，跑多页任务时只能反复消耗本机 IP，稍不留神就触发限流；而想用代理轮换，往往又被绑定昂贵的云端月费订阅。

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
- **一键检测出口 IP**：实时查看当前出口 IP、国家/城市归属与延迟。

### 2. 多格式干净导出与可复用 JSON Recipe

<p align="center">
  <img src="store-assets/slide-3-export-recipes.png" alt="CSV/JSON/TSV/Markdown 导出与 Recipe 规则" width="100%" />
</p>

- **Excel 友好 CSV**：自动带 UTF-8 BOM，中文/日文/韩文双击打开零乱码。
- **一键复制 TSV**：直接粘贴到 Excel、飞书表格、Google Sheets。
- **4 套开箱模板**：HTML 表格、电商商品网格、搜索引擎结果（SERP）、目录列表卡片，支持保存与导入导出 JSON 规则。
- **合规防护**：支持随机拟人延迟、暂停/继续/停止、行去重，遇到人机验证自动暂停交由人工处理。

---

## 30 秒本地直装指南（Chrome / Edge / Brave / Arc）

> Chrome 商店审核中（扩展 ID：`iejjnppfcpbajocdddbdemfamkpeipml`），过审前可直接下载与提审包完全一致的本地 ZIP：

1. 下载 [`ipcrazy-web-scraper-v1.0.0.zip`](https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.0.zip)（或从 [GitHub Releases](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest) 下载）并解压到电脑固定文件夹。
2. 浏览器地址栏打开 `chrome://extensions/`（Edge 打开 `edge://extensions/`）。
3. 开启右上角 **开发者模式（Developer mode）**。
4. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选中包含 `manifest.json` 的文件夹。
5. 将 **CrazyScraper** 固定到工具栏，点击图标即可唤出侧边栏开始采集。

```text
安装包：ipcrazy-web-scraper-v1.0.0.zip（64 KB）
SHA-256: 226ba370fd22eab81a1ae32fdda94e5d4b59a169ad494b6426e0a2a1b341f877
```

---

## 搭配 IPCrazy 代理生态

- **动态住宅代理**（220+ 国家地区，`$1.69/GB`，`$1` 起充）与 **不限流量原生静态 ISP** → [ipcrazy.com/zh/pricing](https://ipcrazy.com/zh/pricing)
- **IPCrazy Proxy 代理切换插件**（Manifest V3 一键切换 + 407 自动鉴权）→ [Chrome 应用商店](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)
- **IPCrazy Agent MCP & Skill**（`@ipcrazy/mcp-server`）→ [ipcrazy-com/ipcrazy-mcp-server](https://github.com/ipcrazy-com/ipcrazy-mcp-server)
- **产品文档** → [docs.ipcrazy.com/cn](https://docs.ipcrazy.com/cn)

## 开源协议

[MIT](LICENSE) © [IPCrazy](https://ipcrazy.com)
