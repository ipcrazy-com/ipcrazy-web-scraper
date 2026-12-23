<div align="center">

<a href="https://crazyscraper.com">
  <img src="store-assets/icon-512.png" alt="Логотип CrazyScraper" width="96" height="96" />
</a>

<h1>CrazyScraper <sub>by IPCrazy</sub></h1>

<p>
  <strong>Бесплатный визуальный веб-скрапер с открытым исходным кодом в боковой панели Chrome: автоопределение списков в 1 клик, 4 режима пагинации, экспорт в CSV/JSON/TSV и встроенная ротация HTTP(S)/SOCKS5-прокси.</strong>
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml">
    <img src="https://img.shields.io/badge/Chrome%20Web%20Store-%D0%A3%D1%81%D1%82%D0%B0%D0%BD%D0%BE%D0%B2%D0%B8%D1%82%D1%8C%20%D0%B1%D0%B5%D1%81%D0%BF%D0%BB%D0%B0%D1%82%D0%BD%D0%BE-2563eb?style=flat-square&logo=googlechrome&logoColor=white" alt="Установить бесплатно из Chrome Web Store" />
  </a>
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest">
    <img src="https://img.shields.io/badge/version-v1.0.1-4F8DFF?style=flat-square" alt="Версия v1.0.1" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="Лицензия MIT" />
  </a>
  <img src="https://img.shields.io/badge/%D0%B7%D0%B0%D0%B2%D0%B8%D1%81%D0%B8%D0%BC%D0%BE%D1%81%D1%82%D0%B8-%D0%BD%D0%BE%D0%BB%D1%8C-0f172a?style=flat-square" alt="Ноль зависимостей" />
  <img src="https://img.shields.io/badge/i18n-8%20%D1%8F%D0%B7%D1%8B%D0%BA%D0%BE%D0%B2-f2b33d?style=flat-square" alt="8 языков" />
</p>

<p>
  <a href="https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml"><strong>Установить в Chrome (Chrome Web Store)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip"><strong>Офлайн ZIP (v1.0.1)</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest"><strong>GitHub Releases</strong></a>
  &nbsp;·&nbsp;
  <a href="https://crazyscraper.com"><strong>Документация</strong></a>
</p>

<p>
  <a href="README.md">English</a>
  &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
  &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
  &nbsp;·&nbsp;
  <strong><a href="README.ru.md">Русский</a></strong>
</p>

<br />

<a href="https://crazyscraper.com">
  <img src="store-assets/slide-1-sidepanel.png" alt="Визуальный веб-скрапер CrazyScraper в боковой панели Chrome" width="100%" />
</a>

</div>

---

## Демонстрация за 30 секунд (демо-пример: публичный каталог товаров)

Посмотрите, как **CrazyScraper** извлекает публичный демо-каталог из 50 строк (`catalog.example.com/hardware`) за **5 кликов — без единой строчки кода**:

<p align="center">
  <img src="store-assets/demo-catalog.gif" alt="5-шаговая демонстрация CrazyScraper на публичном демо-каталоге товаров" width="100%" />
</p>

1. **Откройте публичную страницу и боковую панель**: перейдите на любую публичную страницу со списком или таблицей (например, `https://catalog.example.com/hardware?page=1`) и нажмите значок **CrazyScraper** на панели инструментов Chrome.
2. **Нажмите `✦ Auto-Detect` в 1 клик**: CrazyScraper автоматически подсветит повторяющиеся карточки каталога (`Row #1`…`Row #50`) синей пунктирной рамкой.
3. **Выберите нужные поля кликом (`＋ Pick Field`)**: просто кликните по любому элементу на странице (например, название товара и цена), чтобы визуально добавить столбцы — нажать `Esc` для отмены можно в любой момент.
4. **Выберите режим пагинации и запустите (`▶ Start Extraction`)**: выберите **Click Next** (либо Infinite Scroll / Шаблон URL), при необходимости включите **ротацию сессий прокси** для мультирегионального QA и соберите строки в таблицу предпросмотра.
5. **Экспортируйте в 1 клик (`⬇ CSV` / `⬇ JSON` / `📋 Copy TSV`)**: скачайте готовый для Excel файл UTF-8 BOM CSV (`catalog-sample.csv`) без проблем с кодировкой для кириллицы и CJK.

> **Демонстрационный шаблон JSON**: [`store-assets/catalog-sample-recipe.json`](store-assets/catalog-sample-recipe.json) показывает структуру рецепта для синтетического демо `catalog.example.com` (импортируйте его во вкладке **Recipes**, чтобы изучить схему и адаптировать под ваши публичные страницы).

---

## Почему CrazyScraper?

У большинства лёгких локальных браузерных экстракторов **нет встроенного менеджера профилей прокси** — командам, выполняющим локализованный QA и проверку публичных каталогов в разных регионах, приходится совмещать отдельные прокси-расширения или оплачивать облачные тарифы.

**CrazyScraper** объединяет визуальный no-code скрапер и полноценный движок ротации HTTP(S)/SOCKS5-прокси на базе Manifest V3 прямо в нативной **боковой панели Chrome (Side Panel)** — **100% бесплатно, без регистрации, без облачной привязки и со 100% локальным хранением данных**.

| Возможность | Обычные локальные скраперы | **CrazyScraper (MIT)** |
| :--- | :---: | :---: |
| Визуальное рабочее пространство в Chrome Side Panel | Всплывающее окно / DevTools | **Постоянная боковая панель** |
| Автоопределение списков и таблиц в 1 клик + перебор кандидатов | Частично | **Встроено** |
| Визуальный выбор полей и кнопки «Далее» (отмена по `Esc`) | Есть | **Встроено** |
| 4 режима пагинации (Одна страница / Далее / Скролл / URL `{1..N}`) | Частично | **Все 4 режима** |
| **Встроенный пул ротации HTTP(S) и SOCKS5-прокси** | Нет | **Встроено** |
| **Автосмена IP каждые N страниц** (токен сессии или пул) | Нет | **Встроено** |
| **Фоновая авторизация прокси `407`** (без всплывающих окон) | Нет | **Встроено** |
| UTF-8 BOM CSV (корректно в Excel), JSON, TSV, Markdown | Частично | **Все 4 формата** |
| Полная приватность (без телеметрии и загрузки в облако) | Зависит от расширения | **100% локально** |

---

## Обзор возможностей

### 1. Визуальный сбор в боковой панели и 4 режима обхода

Нажмите на значок расширения, чтобы открыть CrazyScraper рядом с активной вкладкой — без переключения окон и перегруженного DevTools:

- **Автоопределение в 1 клик (Auto-Detect)**: автоматически оценивает повторяющиеся DOM-контейнеры (HTML-таблицы, витрины товаров, результаты поиска, карточки каталогов) с живой подсветкой строк и мгновенным переключением кандидатов.
- **Визуальный выбор полей**: кликните на любой элемент, чтобы извлечь **Текст**, **Ссылку (`href`)**, **Изображение (`src`)**, **Очищенную цену** или **Inner HTML**, а также визуально указать кнопку следующей страницы.
- **4 режима пагинации и пакетного сбора**:
  - `Single Page` — мгновенное извлечение текущей страницы
  - `Click Next Button` — автоматический переход по многостраничной навигации
  - `Infinite Scroll` — поэтапная прокрутка и сбор подгружаемого контента
  - `URL Pattern Batch` — разворачивает диапазоны вида `https://example.com/list?page={1..10}` или `{0..100:20}`, а также списки URL построчно
- **Бережный темп и защитные механизмы**: настраиваемые случайные паузы, управление **Пауза / Продолжить / Стоп** в реальном времени, дедупликация строк и **автоматическая пауза** при появлении проверки на человека (CrazyScraper никогда не пытается обходить CAPTCHA).

---

### 2. Встроенный пул HTTP(S) и SOCKS5-прокси + автосмена IP каждые N страниц

<p align="center">
  <img src="store-assets/slide-2-proxy-rotation.png" alt="Встроенный пул ротации HTTP(S) и SOCKS5 прокси" width="100%" />
</p>

Работает из коробки с **любым** провайдером HTTP, HTTPS или SOCKS5-прокси (а также напрямую без прокси) — регистрация не требуется:

- **Умная вставка и массовый импорт**: вставляйте отдельные строки или целые списки практически в любом популярном формате:
  ```text
  http://user-country-us-session-a1b2c3:pass@gate.ipcrazy.com:2000#US-Residential
  socks5://user:pass@static.ipcrazy.com:6616#DE-Native-ISP
  static.ipcrazy.com:6616:user:pass
  curl -x http://user:pass@host:port https://example.com
  ```
- **Тихая фоновая авторизация `407`**: реализована через Manifest V3 `webRequestAuthProvider` с защитой от бесконечных повторов, поэтому Chrome больше не прерывает сбор назойливыми окнами ввода логина и пароля.
- **Авторотация IP каждые N страниц**:
  - **Динамические резидентные шлюзы**: автоматически обновляют параметры сессии (`-session-xxxx`, `_sid_xxxx`, `session:xxxx`) каждые N страниц для получения нового выходного IP.
  - **Списки статических прокси**: автоматически переключаются по кругу (round-robin) по вашему импортированному пулу.
- **Проверка выходного IP в 1 клик**: проверьте текущий выходной IP, страну, город и задержку перед запуском многостраничных задач.

---

### 3. Чистый экспорт в разные форматы и переиспользуемые JSON-рецепты

<p align="center">
  <img src="store-assets/slide-3-export-recipes.png" alt="Экспорт в CSV, JSON, TSV, Markdown и переиспользуемые JSON-рецепты" width="100%" />
</p>

- **UTF-8 BOM CSV (RFC 4180)**: корректно открывается в Microsoft Excel без искажения кириллицы, CJK и диакритических символов.
- **JSON и Markdown-таблица**: сразу готовы для пайплайнов данных, LLM и технической документации.
- **Копирование TSV в 1 клик**: вставляйте напрямую в Google Таблицы, Excel или Lark/Feishu Sheets.
- **Переиспользуемые JSON-рецепты**: сохраняйте, загружайте, импортируйте и делитесь шаблонами сбора локально — в комплекте уже идут **4 универсальных стартовых рецепта**:
  1. `Generic HTML Table` (Универсальная HTML-таблица)
  2. `Public Product Catalog` (Публичный каталог товаров)
  3. `Structured Articles & Feeds` (Статьи и ленты материалов)
  4. `Directory & Listing Cards` (Каталоги и карточки объявлений)

<details>
<summary><strong>Пример формата JSON-рецепта (нажмите, чтобы раскрыть)</strong></summary>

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

## Локальная установка за 30 секунд (Chrome / Edge / Brave / Arc)

> Расширение опубликовано в [Chrome Web Store](https://chromewebstore.google.com/detail/ipcrazy-web-scraper-%E2%80%94-no/iejjnppfcpbajocdddbdemfamkpeipml) (ID: `iejjnppfcpbajocdddbdemfamkpeipml`), а также доступно как полностью идентичный офлайн-архив v1.0.1 для локальной установки за 30 секунд:

1. **Скачайте и распакуйте** [`ipcrazy-web-scraper-v1.0.1.zip`](https://github.com/ipcrazy-com/ipcrazy-web-scraper/releases/latest) (или через [прямое зеркало на ipcrazy.com](https://ipcrazy.com/downloads/ipcrazy-web-scraper-v1.0.1.zip)) в постоянную папку на компьютере.
2. Откройте `chrome://extensions/` в Chrome (или `edge://extensions/` в Edge / `brave://extensions/` в Brave).
3. Включите **Режим разработчика (Developer mode)** в правом верхнем углу.
4. Нажмите **Загрузить распакованное расширение (Load unpacked)** в левом верхнем углу и выберите папку с файлом `manifest.json`.
5. Закрепите **CrazyScraper** на панели инструментов и нажмите на его значок, чтобы открыть боковую панель.

```text
Файл:    ipcrazy-web-scraper-v1.0.1.zip (66.4 KB)
SHA-256: c58ef19539f99c938c73aa6c84057de08ee8b75ad81fe5f4696944c32679818c
```

---

## Приватность и архитектура

- **100% автономный Manifest V3**: ноль внешних npm-пакетов, ноль удалённых скриптов, ноль обфусцированного кода.
- **Только локальное хранилище**: строки предпросмотра хранятся исключительно в оперативной памяти боковой панели до очистки или закрытия панели; сохранённые рецепты, профили прокси (включая учётные данные), списки исключений и результат последней проверки выходного IP (IP, задержка и метка времени от `https://ipcrazy.com/api/v1/ip`) хранятся локально в `chrome.storage.local` (активные учётные данные также кэшируются в `chrome.storage.session`) — извлечённый контент никогда не отправляется на серверы IPCrazy.
- **Инъекция DOM по требованию**: скрипт `extension/src/content/scraper-agent.js` внедряется только когда вы явно нажимаете Auto-Detect, Pick Element или Start Extraction — и никогда не работает в фоне на остальных вкладках.
- **Локализация на 8 языках**: `en`, `zh_CN`, `ja`, `ko`, `es`, `de`, `fr`, `pt_BR`.

---

## Частые вопросы (FAQ)

**В. Расширение действительно бесплатное? Есть ли лимиты на количество строк?**  
О. Да, CrazyScraper полностью бесплатен и распространяется под лицензией MIT. Нет ни регистрации, ни лимитов на строки, ни скрытых платных тарифов.

**В. Нужно ли иметь аккаунт IPCrazy, чтобы пользоваться встроенными прокси?**  
О. Нет. Расширение работает с любыми стандартными HTTP, HTTPS и SOCKS5-прокси любых провайдеров, а также может собирать данные напрямую без прокси.

**В. Что происходит, если сайт показывает CAPTCHA или проверку на человека?**  
О. CrazyScraper автоматически ставит обход на паузу, чтобы вы могли пройти проверку вручную. Расширение принципиально не обходит CAPTCHA и средства контроля доступа.

**В. Отправляются ли собранные данные или учётные данные прокси на внешние серверы?**  
О. Нет. Собранные строки остаются только в локальной памяти боковой панели до очистки или закрытия, а рецепты, профили прокси и результат последней проверки выходного IP (по вашему клику к `https://ipcrazy.com/api/v1/ip`) хранятся локально в `chrome.storage.local` (активный кэш авторизации — в `chrome.storage.session`).

---

## Разработка и сборка

Требуется **Node.js 20+**. Сторонние зависимости отсутствуют.

```bash
# Запуск модульных тестов и проверки манифеста (8/8 тестов)
npm test

# Сборка детерминированного ZIP для Chrome Web Store (dist/ipcrazy-web-scraper-v1.0.1.zip)
npm run build:zip

# Перегенерация иконок из векторного исходника
node scripts/generate-icons.mjs

# Перерендеринг маркетинговых изображений 1280x800 и 440x280 для Chrome Web Store
npm run render:assets
```

Отправка semver-тега (например, `v1.0.1`) запускает [`.github/workflows/release.yml`](.github/workflows/release.yml), который проверяет тесты и синтаксис, публикует детерминированный ZIP и `SHA256SUMS.txt` в GitHub Releases и автоматически синхронизирует релиз с Chrome Web Store (`iejjnppfcpbajocdddbdemfamkpeipml`).

---

## Часть экосистемы IPCrazy

Нужны чистые резидентные или статические ISP-прокси для работы с CrazyScraper?

- **Динамические резидентные прокси** (220+ стран, `$1.69/ГБ`, пополнение от `$1`) и **безлимитные нативные статические ISP-прокси** → [ipcrazy.com](https://ipcrazy.com/pricing)
- **Официальный сайт CrazyScraper** → [crazyscraper.com](https://crazyscraper.com)
- **IPCrazy Proxy Switcher** (переключатель прокси в 1 клик для Chrome) → [Chrome Web Store](https://chromewebstore.google.com/detail/ipcrazy-proxy/gconplafmabijincjjiocmlkbgilenoh) · [GitHub](https://github.com/ipcrazy-com/ipcrazy-proxy-extension)
- **IPCrazy Agent MCP & Skill** (`@ipcrazy/mcp-server` для Claude Code / Codex / Cursor) → [ipcrazy-com/ipcrazy-mcp-server](https://github.com/ipcrazy-com/ipcrazy-mcp-server)
- **Документация** → [docs.ipcrazy.com](https://docs.ipcrazy.com)
- **Официальный X (Twitter)** → [@IPCrazy_com](https://x.com/IPCrazy_com)

---

## Уведомление о соблюдении правил

CrazyScraper создан исключительно для сбора общедоступных неперсональных веб-данных и авторизованного QA/исследования локализации. Пользователи самостоятельно несут ответственность за соблюдение применимого законодательства (включая GDPR и PIPL), условий использования целевых сайтов, правил `robots.txt` и ограничений частоты запросов. Не извлекайте закрытые или персональные данные без разрешения. Расширение никогда не пытается обходить CAPTCHA или механизмы контроля доступа; при обнаружении проверки на человека сбор автоматически приостанавливается. Подробнее: [Политика допустимого использования (AUP)](https://ipcrazy.com/docs/acceptable-use), [Условия использования](https://ipcrazy.com/terms-of-service) и [Политика конфиденциальности](https://ipcrazy.com/privacy-policy).

## Лицензия

[MIT](LICENSE) © [IPCrazy](https://ipcrazy.com)
