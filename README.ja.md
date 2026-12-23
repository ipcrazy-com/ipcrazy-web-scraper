<div align="center">

<a href="https://crazyscraper.com">
  <img src="store-assets/icon-512.png" alt="CrazyScraper ロゴ" width="96" height="96" />
</a>

<h1>CrazyScraper <sub>by IPCrazy</sub></h1>

<p>
  <strong>完全無料・オープンソースの Chrome サイドパネル型ビジュアル Web スクレイパー。ワンクリックのリスト自動検出、4種類の自動ページネーション、CSV/JSON/TSV エクスポート、さらに HTTP(S)/SOCKS5 プロキシ自動ローテーションを標準搭載。</strong>
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml">
    <img src="https://img.shields.io/badge/Chrome%20Web%20Store-%E7%84%A1%E6%96%99%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-2563eb?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome ウェブストアから無料インストール" />
  </a>
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest">
    <img src="https://img.shields.io/badge/version-v1.0.1-4F8DFF?style=flat-square" alt="バージョン v1.0.1" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="MIT ライセンス" />
  </a>
  <img src="https://img.shields.io/badge/%E5%A4%96%E9%83%A8%E4%BE%9D%E5%AD%98-%E3%82%BC%E3%83%AD-0f172a?style=flat-square" alt="外部依存ゼロ" />
  <img src="https://img.shields.io/badge/%E5%AF%BE%E5%BF%9C%E8%A8%80%E8%AA%9E-8%E8%A8%80%E8%AA%9E-f2b33d?style=flat-square" alt="8言語対応" />
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml"><strong>Chrome に追加（Chrome ウェブストア）</strong></a>
  &nbsp;·&nbsp;
  <a href="https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip"><strong>オフライン ZIP（v1.0.1）</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest"><strong>GitHub Releases</strong></a>
  &nbsp;·&nbsp;
  <a href="https://crazyscraper.com"><strong>公式サイト・ドキュメント</strong></a>
</p>

<p>
  <a href="README.md">English</a>
  &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
  &nbsp;·&nbsp;
  <strong><a href="README.ja.md">日本語</a></strong>
  &nbsp;·&nbsp;
  <a href="README.ru.md">Русский</a>
</p>

<br />

<a href="https://crazyscraper.com">
  <img src="store-assets/slide-1-sidepanel.png" alt="CrazyScraper Chrome サイドパネル ビジュアルデータ抽出" width="100%" />
</a>

</div>

---

## 30秒ライブデモ（サンプル：公開商品カタログをノーコードで一括抽出）

公開サンプル商品カタログ（`catalog.example.com/hardware`）から50件のデータを**わずか5クリック・コード不要**で抽出する流れをご覧ください。

<p align="center">
  <img src="store-assets/demo-catalog.gif" alt="CrazyScraper 5ステップ操作デモ（公開商品カタログ抽出）" width="100%" />
</p>

1. **公開ページを開いてサイドパネルを起動**：公開されている一覧・テーブルページ（例：`https://catalog.example.com/hardware?page=1`）を開き、Chrome ツールバーの **CrazyScraper** アイコンをクリックします。
2. **ワンクリック「`✦ Auto-Detect`」**：50件の繰り返しカード（`Row #1`〜`Row #50`）を自動認識し、青い破線枠でハイライト表示します。
3. **ポイント＆クリックで項目選択（「`＋ Pick Field`」）**：ページ上の任意の要素（商品名や価格など）をクリックするだけで列を追加できます（`Esc` キーでいつでもキャンセル可能）。
4. **ページネーションを選んで実行（「`▶ Start Extraction`」）**：**Click Next**（または Infinite Scroll / URL パターン）を選び、必要に応じて多地域 QA 向けに **プロキシセッション切替** を有効にして実行します。
5. **ワンクリックでエクスポート（「`⬇ CSV`」/「`⬇ JSON`」/「`📋 Copy TSV`」）**：日本語や中国語も Excel で文字化けしない UTF-8 BOM 付き CSV（`catalog-sample.csv`）を即座にダウンロードできます。

> **サンプルレシピ構造**：[`store-assets/catalog-sample-recipe.json`](store-assets/catalog-sample-recipe.json) は上記の合成デモ（`catalog.example.com`）に対応する JSON スキーマ例です。**Recipes** タブからインポートして形式を確認し、対象公開ページに合わせて調整できます。

---

## なぜ CrazyScraper なのか？

一般的な軽量ローカルスクレイパーには**プロキシプロファイル管理機能が内蔵されていません**。多地域ローカライズ QA や公開カタログ確認を行うチームは、別のプロキシ拡張機能を併用したり有料クラウドプランを契約したりする必要があります。

**CrazyScraper** は、ノーコードのビジュアルスクレイパーと Manifest V3 準拠の HTTP(S)/SOCKS5 プロキシ自動ローテーションエンジンを Chrome ネイティブの **Side Panel（サイドパネル）** に統合しました。**完全無料・アカウント登録不要・クラウド縛りなし・100% ローカル保存**で利用できます。

| 機能・特徴 | 一般的なローカル拡張機能 | **CrazyScraper（MIT ライセンス）** |
| :--- | :---: | :---: |
| Chrome サイドパネル常駐ワークスペース | ポップアップ / DevTools | **ネイティブ Side Panel** |
| リスト・テーブルのワンクリック自動検出＆候補切替 | 一部対応 | **標準搭載** |
| ポイント＆クリック項目選択＆次へボタン指定（`Esc` 解除） | 対応 | **標準搭載** |
| 4種類のページネーション（単一 / 次へ / スクロール / URL `{1..N}`） | 一部対応 | **全4種対応** |
| **HTTP(S) & SOCKS5 プロキシローテーションプール内蔵** | 非対応 | **標準搭載** |
| **N ページごとの自動 IP ローテーション**（セッション / プール） | 非対応 | **標準搭載** |
| **バックグラウンドでのサイレント `407` プロキシ認証**（ポップアップなし） | 非対応 | **標準搭載** |
| UTF-8 BOM 付き CSV（Excel 日本語文字化け防止）、JSON、TSV、Markdown | 一部対応 | **全4形式対応** |
| ローカル完結プライバシー（テレメトリなし・クラウド送信なし） | 拡張機能による | **100% ローカル** |

---

## 主な機能

### 1. ビジュアル・サイドパネル抽出 ＆ 4つのクロールモード

ツールバーアイコンをクリックするだけで閲覧中タブの横にサイドパネルが開きます。ウィンドウ切り替えや DevTools の煩雑さは不要です。

- **ワンクリック自動検出（Auto-Detect）**：HTML テーブル、EC 商品グリッド、検索結果、ディレクトリカードなどの繰り返し DOM 構造を自動スコアリングし、破線ハイライトと候補切替で即座に選択できます。
- **ポイント＆クリック項目ピッカー**：ページ上の要素をクリックして **テキスト（Text）**、**リンク（`href`）**、**画像（`src`）**、**整形済み価格（Cleaned Price）**、**Inner HTML** を取得可能。「次へ」ボタンも視覚的に指定できます。
- **4つのページネーション＆一括処理モード**：
  - `Single Page` — 表示中ページを即座に抽出
  - `Click Next Button` — 複数ページの「次へ」ボタンを自動クリック巡回
  - `Infinite Scroll` — 段階スクロールによる遅延読み込みコンテンツの収集
  - `URL Pattern Batch` — `https://example.com/list?page={1..10}` や `{0..100:20}` の範囲展開、および改行区切りの URL リスト一括処理に対応
- **安全なペーシングと自動保護機能**：人間に近いランダム待機時間の設定、リアルタイムの **一時停止 / 再開 / 停止**、重複行の自動除去に加え、認証画面（CAPTCHA 等）が表示された場合は**自動一時停止**してユーザーの操作を待ちます（CrazyScraper は CAPTCHA の回避を一切行いません）。

---

### 2. HTTP(S) & SOCKS5 プロキシプール内蔵 ＆ N ページごとの自動 IP 切替

<p align="center">
  <img src="store-assets/slide-2-proxy-rotation.png" alt="HTTP(S) および SOCKS5 プロキシ自動ローテーションプール" width="100%" />
</p>

**あらゆる** HTTP / HTTPS / SOCKS5 プロキシサービスとそのまま連携可能（プロキシなしの直接接続も可）。アカウント登録は一切不要です。

- **スマートペースト＆一括インポート**：単一行または複数行のプロキシ文字列を一般的な書式のまま貼り付けるだけで自動解析・重複排除します。
  ```text
  http://user-country-us-session-a1b2c3:pass@gate.ipcrazy.com:2000#US-Residential
  socks5://user:pass@static.ipcrazy.com:6616#DE-Native-ISP
  static.ipcrazy.com:6616:user:pass
  curl -x http://user:pass@host:port https://example.com
  ```
- **サイレント `407` プロキシ認証**：Manifest V3 の `webRequestAuthProvider` を採用し、リトライループ防止機構も内蔵。クロール中に Chrome の認証ポップアップが何度も表示されるストレスを解消します。
- **N ページごとの自動 IP ローテーション**：
  - **動的レジデンシャルゲートウェイ**：N ページごとにセッションパラメータ（`-session-xxxx`、`_sid_xxxx`、`session:xxxx`）を自動更新し、新しい出口 IP を割り当てます。
  - **静的プロキシリスト**：インポートしたプロキシプールをラウンドロビン形式で自動巡回します。
- **ワンクリック出口 IP チェック**：大規模な複数ページ取得を開始する前に、現在の出口 IP・国・都市・レイテンシをリアルタイムで確認できます。

---

### 3. 多形式クリーンエクスポート ＆ 再利用可能な JSON レシピ

<p align="center">
  <img src="store-assets/slide-3-export-recipes.png" alt="CSV/JSON/TSV/Markdown エクスポートと再利用可能な JSON レシピ" width="100%" />
</p>

- **UTF-8 BOM 付き CSV（RFC 4180）**：Microsoft Excel でダブルクリックしても日本語・中国語・韓国語が文字化けしません。
- **JSON ＆ Markdown テーブル**：データパイプライン、LLM 入力、ドキュメント作成にそのまま活用できます。
- **ワンクリック TSV コピー**：Google スプレッドシート、Excel、Lark / 飛書シートへ即座に貼り付け可能。
- **再利用可能な JSON レシピ**：抽出ルールをローカルに保存・読み込み・インポート・共有できます。初期状態で **4つの汎用スターターレシピ** を同梱：
  1. `Generic HTML Table`（汎用 HTML テーブル）
  2. `Public Product Catalog`（公開商品カタログ）
  3. `Structured Articles & Feeds`（記事・フィード一覧）
  4. `Directory & Listing Cards`（ディレクトリ・カード一覧）

<details>
<summary><strong>JSON レシピの書式例（クリックして展開）</strong></summary>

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

## 30秒ローカルインストール手順（Chrome / Edge / Brave / Arc）

> [Chrome ウェブストア](https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml)（拡張機能 ID：`iejjnppfcpbajocdddbdemfamkpeipml`）で公開中のほか、同一ソースからビルドされた v1.0.1 オフライン ZIP を30秒でローカル導入できます。

1. [`ipcrazy-web-scraper-v1.0.1.zip`](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest)（または [ipcrazy.com 高速ミラー](https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip)）をダウンロードし、PC 上の任意のフォルダに展開します。
2. Chrome のアドレスバーで `chrome://extensions/` を開きます（Edge は `edge://extensions/`、Brave は `brave://extensions/`）。
3. 右上の **デベロッパーモード（Developer mode）** をオンにします。
4. 左上の **パッケージ化されていない拡張機能を読み込む（Load unpacked）** をクリックし、`manifest.json` が入っている展開済みフォルダを選択します。
5. ツールバーに **CrazyScraper** をピン留めし、アイコンをクリックしてサイドパネルを起動します。

```text
ファイル: ipcrazy-web-scraper-v1.0.1.zip (66.4 KB)
SHA-256:  c58ef19539f99c938c73aa6c84057de08ee8b75ad81fe5f4696944c32679818c
```

---

## プライバシーとアーキテクチャ

- **完全自己完結型 MV3**：外部 npm パッケージゼロ、リモートスクリプトゼロ、難読化コードゼロ。
- **100% ローカル保存**：抽出プレビュー行はクリアまたはサイドパネルを閉じるまで端末のローカルメモリ上のみに保持されます。保存レシピ、プロキシ設定（認証情報を含む）、バイパスリスト、直近の出口 IP チェック結果（`https://ipcrazy.com/api/v1/ip` の IP・レイテンシ・時刻）は端末内の `chrome.storage.local`（有効なプロキシ認証情報は `chrome.storage.session` にもキャッシュ）に保存され、抽出したページデータがサーバーへ送信されることはありません。
- **オンデマンド DOM インジェクション**：`extension/src/content/scraper-agent.js` はユーザーが Auto-Detect・要素選択・抽出開始をクリックしたときにのみ注入され、通常閲覧中のタブには一切干渉しません。
- **8言語ストアメタデータ対応**：`en`、`zh_CN`、`ja`、`ko`、`es`、`de`、`fr`、`pt_BR`。

---

## よくある質問（FAQ）

**Q. 本当に無料ですか？アカウント登録や有料制限はありますか？**  
A. はい、MIT ライセンスの完全無料オープンソースです。アカウント登録、行数制限、クラウド課金などは一切ありません。

**Q. IPCrazy 以外のプロキシサービスでも使えますか？プロキシなしでも動きますか？**  
A. もちろんです。標準的な HTTP / HTTPS / SOCKS5 プロキシであればどのプロバイダーでも利用できます。プロキシを設定せず、そのまま直接接続でスクレイピングすることも可能です。

**Q. CAPTCHA や人間確認画面が出た場合はどうなりますか？**  
A. CrazyScraper は人間確認を検出すると自動的にクロールを一時停止します。CAPTCHA やアクセス制御の回避機能は備えておらず、ユーザーが確認を完了した後に手動で再開する設計です。

**Q. 抽出したデータやプロキシの認証情報が外部サーバーに送信されることはありますか？**  
A. いいえ。抽出データやプロキシ認証情報が外部サーバーへ送信されることはありません。抽出プレビュー行はサイドパネルのメモリ内のみに保持され、レシピ・プロキシ設定・直近の出口 IP 確認結果（任意クリック時のみ `https://ipcrazy.com/api/v1/ip` へ問い合わせ）は端末内の `chrome.storage.local`（有効認証キャッシュは `chrome.storage.session`）にローカル保存されます。

---

## 開発とビルド

**Node.js 20+** が必要です（サードパーティ依存なし）。

```bash
# ユニットテストおよびマニフェスト準拠テストを実行（8/8 テスト）
npm test

# Chrome ウェブストア提出用の再現可能な ZIP をビルド（dist/ipcrazy-web-scraper-v1.0.1.zip）
npm run build:zip

# ベクターソースから高解像度アイコンを再生成
node scripts/generate-icons.mjs

# Chrome ウェブストア用 1280x800 / 440x280 アセットを再レンダリング
npm run render:assets
```

Semver タグ（例：`v1.0.1`）をプッシュすると、[`.github/workflows/release.yml`](.github/workflows/release.yml) がテストと構文検証を実行し、再現可能な ZIP と `SHA256SUMS.txt` を GitHub Releases に公開したうえで、Chrome ウェブストア（`iejjnppfcpbajocdddbdemfamkpeipml`）へ自動同期します。

---

## IPCrazy エコシステム

CrazyScraper と組み合わせて使えるクリーンで高品質なレジデンシャル IP / 静的 ISP プロキシをお探しですか？

- **動的レジデンシャルプロキシ**（220以上の国と地域、`$1.69/GB`、最低チャージ `$1`）＆ **データ量無制限・ネイティブ静的 ISP プロキシ** → [ipcrazy.com](https://ipcrazy.com/pricing)
- **CrazyScraper 公式サイト** → [crazyscraper.com](https://crazyscraper.com)
- **IPCrazy Proxy Switcher**（ワンクリック Chrome プロキシ切替拡張機能）→ [Chrome ウェブストア](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)
- **IPCrazy Agent MCP & Skill**（Claude Code / Codex / Cursor 向け `@ipcrazy/mcp-server`）→ [ipcrazy-com/ipcrazy-mcp-server](https://github.com/ipcrazy-com/ipcrazy-mcp-server)
- **製品ドキュメント** → [docs.ipcrazy.com](https://docs.ipcrazy.com)
- **公式 X（Twitter）** → [@IPCrazy_com](https://x.com/IPCrazy_com)

---

## コンプライアンスに関する注意事項

CrazyScraper は、公開・非個人 Web データの収集および正当な権限に基づく QA・ローカライズ検証用途のみを目的として設計されています。対象ウェブサイトの利用規約、`robots.txt`、レート制限、および適用法令（GDPR や個人情報保護法など）を遵守してご利用ください。権限なくログイン必須データや個人情報を収集しないでください。本拡張機能は CAPTCHA やアクセス制御を回避する機能を持たず、人間確認を検出した際は自動的にクロールを一時停止します。詳細は [IPCrazy 利用規定（AUP）](https://ipcrazy.com/ja/docs/acceptable-use)、[利用規約](https://ipcrazy.com/ja/terms-of-service)、[プライバシーポリシー](https://ipcrazy.com/ja/privacy-policy) をご確認ください。

## ライセンス

[MIT](LICENSE) © [IPCrazy](https://ipcrazy.com)
