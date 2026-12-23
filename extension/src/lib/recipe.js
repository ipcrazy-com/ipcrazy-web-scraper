/**
 * Scraper recipe normalization, validation, and starter templates.
 */

export const VALID_ATTRS = new Set(['text', 'href', 'src', 'price', 'html']);
export const VALID_MODES = new Set(['single', 'next_button', 'infinite_scroll', 'url_pattern']);

export function normalizeField(raw, idx = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const selector = String(raw.selector || '').trim();
  if (!selector) return null;
  const name =
    String(raw.name || `field_${idx + 1}`)
      .trim()
      .replace(/\s+/g, '_')
      .slice(0, 48) || `field_${idx + 1}`;
  const attr = VALID_ATTRS.has(raw.attr) ? raw.attr : 'text';
  return { name, selector, attr };
}

export function normalizeRecipe(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const fields = Array.isArray(raw.fields)
    ? raw.fields.map((f, i) => normalizeField(f, i)).filter(Boolean)
    : [];
  const rowSelector = String(raw.rowSelector || '').trim();
  if (!rowSelector && fields.length === 0) return null;

  return {
    id: String(raw.id || `rcp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`),
    name: String(raw.name || 'Untitled Recipe').trim().slice(0, 80),
    domain: String(raw.domain || '').trim().slice(0, 120),
    rowSelector,
    fields,
    mode: VALID_MODES.has(raw.mode) ? raw.mode : 'single',
    nextSelector: String(raw.nextSelector || '').trim(),
    urlPattern: String(raw.urlPattern || '').trim(),
    maxPages: Math.max(1, Math.min(200, Number(raw.maxPages) || 5)),
    delayMinMs: Math.max(300, Math.min(30000, Number(raw.delayMinMs) || 1200)),
    delayMaxMs: Math.max(500, Math.min(60000, Number(raw.delayMaxMs) || 2800)),
    dedupe: raw.dedupe !== false,
    updatedAt: Number(raw.updatedAt) || Date.now(),
  };
}

export const STARTER_RECIPES = [
  {
    id: 'starter_table',
    name: 'Generic HTML Table',
    domain: 'Any website with <table>',
    rowSelector: 'table tbody tr',
    fields: [
      { name: 'col_1', selector: 'td:nth-child(1)', attr: 'text' },
      { name: 'col_2', selector: 'td:nth-child(2)', attr: 'text' },
      { name: 'col_3', selector: 'td:nth-child(3)', attr: 'text' },
      { name: 'link', selector: 'a', attr: 'href' },
    ],
    mode: 'single',
    nextSelector: '',
    urlPattern: '',
    maxPages: 5,
    delayMinMs: 1200,
    delayMaxMs: 2500,
    dedupe: true,
  },
  {
    id: 'starter_ecommerce',
    name: 'Public Product Catalog',
    domain: 'Generic Storefront Grids',
    rowSelector: '.product-card, .grid__item, li.product, article[data-product]',
    fields: [
      { name: 'title', selector: 'h2, h3, .product-title, .card__heading', attr: 'text' },
      { name: 'price', selector: '.price, :not(meta)[itemprop="price"], [class*="price"]', attr: 'price' },
      { name: 'url', selector: 'a[href]', attr: 'href' },
      { name: 'image', selector: 'img', attr: 'src' },
    ],
    mode: 'next_button',
    nextSelector: 'a[rel="next"], .pagination__next, .pagination-next',
    urlPattern: '',
    maxPages: 5,
    delayMinMs: 1800,
    delayMaxMs: 3800,
    dedupe: true,
  },
  {
    id: 'starter_articles',
    name: 'Structured Articles & Feeds',
    domain: 'Public Blogs / News / Docs',
    rowSelector: 'article, .post-item, .entry-card, .result-card',
    fields: [
      { name: 'title', selector: 'h2, h3, .entry-title', attr: 'text' },
      { name: 'url', selector: 'a[href]', attr: 'href' },
      { name: 'summary', selector: 'p, .excerpt, .summary', attr: 'text' },
    ],
    mode: 'next_button',
    nextSelector: 'a[rel="next"], .pagination-next',
    urlPattern: '',
    maxPages: 3,
    delayMinMs: 2000,
    delayMaxMs: 4500,
    dedupe: true,
  },
  {
    id: 'starter_directory',
    name: 'Directory & Listing Cards',
    domain: 'Public Directories / Catalogs',
    rowSelector: 'article, .card, .listing-item, .result-item',
    fields: [
      { name: 'name', selector: 'h2, h3, h4, .title', attr: 'text' },
      { name: 'summary', selector: 'p, .description, .excerpt', attr: 'text' },
      { name: 'link', selector: 'a[href]', attr: 'href' },
    ],
    mode: 'infinite_scroll',
    nextSelector: '',
    urlPattern: '',
    maxPages: 5,
    delayMinMs: 1500,
    delayMaxMs: 3000,
    dedupe: true,
  },
];
