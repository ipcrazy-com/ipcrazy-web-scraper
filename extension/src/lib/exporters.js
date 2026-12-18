/**
 * Data formatting, deduplication, and URL pattern expansion utilities
 * for IPCrazy Web Scraper. Pure ES module (Node & browser compatible).
 */

/**
 * Expand a URL template such as:
 *   https://example.com/items?page={1..5}
 *   https://example.com/items?offset={0..40:10}
 * Also accepts newline-separated explicit URLs.
 */
export function expandUrlTemplate(input, maxUrls = 200) {
  if (!input || typeof input !== 'string') return [];
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  const results = [];
  for (const line of lines) {
    const m = line.match(/\{(\d+)\.\.(\d+)(?::(\d+))?\}/);
    if (!m) {
      if (/^https?:\/\//i.test(line)) {
        results.push(line);
      }
      continue;
    }
    const start = Number(m[1]);
    const end = Number(m[2]);
    const step = Math.max(1, Number(m[3] || 1));
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;

    const dir = start <= end ? 1 : -1;
    for (
      let n = start;
      dir === 1 ? n <= end : n >= end;
      n += dir * step
    ) {
      const url = line.replace(m[0], String(n));
      if (/^https?:\/\//i.test(url)) {
        results.push(url);
      }
      if (results.length >= maxUrls) return results;
    }
  }
  return results.slice(0, maxUrls);
}

/**
 * Deduplicate extracted row objects using either an explicit column or full JSON signature.
 */
export function deduplicateRows(rows, keyColumn = '') {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const sig = keyColumn && row[keyColumn] != null && String(row[keyColumn]).trim() !== ''
      ? String(row[keyColumn]).trim()
      : JSON.stringify(row);
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(row);
  }
  return out;
}

/**
 * Collect ordered column names across all rows, preferring declared field order.
 */
export function resolveColumns(rows, declaredColumns = []) {
  const cols = [];
  const seen = new Set();
  for (const c of declaredColumns) {
    if (c && !seen.has(c)) {
      seen.add(c);
      cols.push(c);
    }
  }
  for (const row of rows || []) {
    if (!row || typeof row !== 'object') continue;
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        cols.push(key);
      }
    }
  }
  return cols;
}

function escapeCsvCell(value) {
  const s = value == null ? '' : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Export rows as RFC 4180 CSV with UTF-8 BOM (so Excel opens CJK text cleanly).
 */
export function toCSV(rows, declaredColumns = [], { bom = true } = {}) {
  const cols = resolveColumns(rows, declaredColumns);
  if (!cols.length) return '';
  const header = cols.map(escapeCsvCell).join(',');
  const body = (rows || []).map((row) =>
    cols.map((c) => escapeCsvCell(row?.[c])).join(',')
  );
  const csv = [header, ...body].join('\r\n');
  return bom ? `\uFEFF${csv}` : csv;
}

/**
 * Export rows as Tab-Separated Values (ideal for pasting directly into Excel / Google Sheets).
 */
export function toTSV(rows, declaredColumns = []) {
  const cols = resolveColumns(rows, declaredColumns);
  if (!cols.length) return '';
  const clean = (v) =>
    (v == null ? '' : String(v)).replace(/[\t\r\n]+/g, ' ').trim();
  const header = cols.map(clean).join('\t');
  const body = (rows || []).map((row) => cols.map((c) => clean(row?.[c])).join('\t'));
  return [header, ...body].join('\n');
}

/**
 * Export rows as pretty JSON array.
 */
export function toJSON(rows) {
  return JSON.stringify(Array.isArray(rows) ? rows : [], null, 2);
}

/**
 * Export rows as newline-delimited JSON (JSONL).
 */
export function toJSONL(rows) {
  return (Array.isArray(rows) ? rows : []).map((r) => JSON.stringify(r)).join('\n');
}

/**
 * Export rows as a GitHub-flavored Markdown table.
 */
export function toMarkdownTable(rows, declaredColumns = []) {
  const cols = resolveColumns(rows, declaredColumns);
  if (!cols.length) return '';
  const esc = (v) =>
    (v == null ? '' : String(v))
      .replace(/\|/g, '\\|')
      .replace(/[\r\n]+/g, ' ')
      .trim();
  const head = `| ${cols.map(esc).join(' | ')} |`;
  const sep = `| ${cols.map(() => '---').join(' | ')} |`;
  const body = (rows || []).map(
    (row) => `| ${cols.map((c) => esc(row?.[c])).join(' | ')} |`
  );
  return [head, sep, ...body].join('\n');
}
