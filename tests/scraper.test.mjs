import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  expandUrlTemplate,
  deduplicateRows,
  resolveColumns,
  toCSV,
  toTSV,
  toJSON,
  toJSONL,
  toMarkdownTable,
} from '../extension/src/lib/exporters.js';
import {
  normalizeField,
  normalizeRecipe,
  STARTER_RECIPES,
} from '../extension/src/lib/recipe.js';
import {
  smartParseProxy,
  parseBulkProxies,
  rotateSessionUsername,
} from '../extension/src/lib/parser.js';
import {
  buildChromeProxyConfig,
  parseBypassInput,
} from '../extension/src/lib/proxy-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('expandUrlTemplate expands ranges, steps, explicit lists, and ignores comments', () => {
  const urls = expandUrlTemplate(`
    # comment line
    https://example.com/list?page={1..3}
    https://example.com/items?offset={0..20:10}
    https://example.com/single
    not-a-url
  `);
  assert.deepEqual(urls, [
    'https://example.com/list?page=1',
    'https://example.com/list?page=2',
    'https://example.com/list?page=3',
    'https://example.com/items?offset=0',
    'https://example.com/items?offset=10',
    'https://example.com/items?offset=20',
    'https://example.com/single',
  ]);

  const capped = expandUrlTemplate('https://example.com/p/{1..50}', 5);
  assert.equal(capped.length, 5);
  assert.equal(capped[4], 'https://example.com/p/5');
});

test('deduplicateRows removes duplicate rows by full signature or explicit keyColumn', () => {
  const rows = [
    { title: 'Item A', url: 'https://a.test/1', price: '$10' },
    { title: 'Item A', url: 'https://a.test/1', price: '$10' },
    { title: 'Item A Updated', url: 'https://a.test/1', price: '$12' },
    { title: 'Item B', url: 'https://a.test/2', price: '$20' },
  ];
  assert.equal(deduplicateRows(rows).length, 3);
  const byUrl = deduplicateRows(rows, 'url');
  assert.equal(byUrl.length, 2);
  assert.equal(byUrl[0].title, 'Item A');
  assert.equal(byUrl[1].title, 'Item B');
});

test('exporters format CSV (BOM + RFC 4180 + CJK), TSV, JSON, JSONL, and Markdown cleanly', () => {
  const rows = [
    { title: 'Coffee, "Dark" Roast', price: '$14.99', note: '精品豆\nLine2' },
    { title: 'Matcha | Kyoto', price: '$19.50', note: '宇治抹茶' },
  ];
  const cols = resolveColumns(rows, ['title', 'price']);
  assert.deepEqual(cols, ['title', 'price', 'note']);

  const csv = toCSV(rows, ['title', 'price']);
  assert.ok(csv.startsWith('\uFEFFtitle,price,note\r\n'));
  assert.ok(csv.includes('"Coffee, ""Dark"" Roast",$14.99,"精品豆\nLine2"'));

  const tsv = toTSV(rows, ['title', 'price']);
  assert.ok(tsv.startsWith('title\tprice\tnote\n'));
  assert.ok(tsv.includes('精品豆 Line2'));

  const parsedJson = JSON.parse(toJSON(rows));
  assert.equal(parsedJson.length, 2);
  assert.equal(parsedJson[1].note, '宇治抹茶');

  const jsonlLines = toJSONL(rows).split('\n');
  assert.equal(jsonlLines.length, 2);
  assert.equal(JSON.parse(jsonlLines[0]).price, '$14.99');

  const md = toMarkdownTable(rows, ['title', 'price']);
  assert.ok(md.includes('Matcha \\| Kyoto'));
  assert.ok(md.includes('| --- | --- | --- |'));
});

test('normalizeField, normalizeRecipe, and STARTER_RECIPES validate properly', () => {
  assert.equal(normalizeField({ name: 'bad' }), null);
  const f = normalizeField({ name: 'Product Title', selector: 'h2.title', attr: 'invalid' }, 0);
  assert.deepEqual(f, { name: 'Product_Title', selector: 'h2.title', attr: 'text' });

  const r = normalizeRecipe({
    name: 'Test Catalog',
    rowSelector: '.item',
    fields: [{ name: 'title', selector: 'h3', attr: 'text' }],
    mode: 'next_button',
    maxPages: 999,
    delayMinMs: 100,
  });
  assert.ok(r);
  assert.equal(r.maxPages, 200);
  assert.equal(r.delayMinMs, 300);
  assert.equal(r.mode, 'next_button');

  assert.equal(STARTER_RECIPES.length, 4);
  for (const starter of STARTER_RECIPES) {
    const norm = normalizeRecipe(starter);
    assert.ok(norm, `Starter recipe ${starter.id} should normalize`);
    assert.ok(norm.fields.length >= 3);
  }
});

test('proxy smart parser, bulk import, session rotation, and Chrome config builder work', () => {
  const single = smartParseProxy('socks5://user1-country-us-session-abc12345:pass99@gate.ipcrazy.com:2000#US-Res');
  assert.equal(single.protocol, 'socks5');
  assert.equal(single.host, 'gate.ipcrazy.com');
  assert.equal(single.port, 2000);
  assert.equal(single.username, 'user1-country-us-session-abc12345');
  assert.equal(single.password, 'pass99');
  assert.equal(single.remark, 'US-Res');

  const bulk = parseBulkProxies(`
    http://u1:p1@static.ipcrazy.com:6616#US-1
    static.ipcrazy.com:6617:u2:p2
    http://u1:p1@static.ipcrazy.com:6616#Dup
    invalid_line
  `);
  assert.equal(bulk.items.length, 2);
  assert.equal(bulk.duplicates, 1);
  assert.equal(bulk.invalid.length, 1);

  const rot1 = rotateSessionUsername('sub1-country-us-session-old12345-time-15');
  assert.equal(rot1.rotated, true);
  assert.notEqual(rot1.username, 'sub1-country-us-session-old12345-time-15');
  assert.ok(rot1.username.startsWith('sub1-country-us-session-'));
  assert.ok(rot1.username.endsWith('-time-15'));

  const rot2 = rotateSessionUsername('sub1_sid_99999');
  assert.equal(rot2.rotated, true);
  assert.ok(rot2.username.startsWith('sub1_sid_'));

  const rot3 = rotateSessionUsername('plain_static_user');
  assert.equal(rot3.rotated, false);
  assert.equal(rot3.username, 'plain_static_user');

  const bypass = parseBypassInput('*.internal.local, 10.0.0.0/8');
  assert.ok(bypass.includes('localhost'));
  assert.ok(bypass.includes('*.internal.local'));

  const cfg = buildChromeProxyConfig(single, ['*.internal.local']);
  assert.equal(cfg.mode, 'fixed_servers');
  assert.equal(cfg.rules.singleProxy.scheme, 'socks5');
  assert.equal(cfg.rules.singleProxy.host, 'gate.ipcrazy.com');
  assert.equal(cfg.rules.singleProxy.port, 2000);
});

test('manifest.json and all 8 _locales bundles are valid and compliant', () => {
  const manifestPath = path.join(rootDir, 'extension', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, '1.0.1');
  assert.deepEqual(manifest.host_permissions, ['<all_urls>']);
  assert.ok(manifest.side_panel?.default_path);
  assert.ok(manifest.permissions.includes('sidePanel'));
  assert.ok(manifest.permissions.includes('proxy'));
  assert.ok(manifest.permissions.includes('webRequestAuthProvider'));

  for (const size of ['16', '32', '48', '128']) {
    const iconFile = path.join(rootDir, 'extension', manifest.icons[size]);
    assert.ok(fs.existsSync(iconFile), `Missing icon ${iconFile}`);
    assert.ok(fs.statSync(iconFile).size > 100);
  }

  const locales = ['en', 'zh_CN', 'ja', 'ko', 'es', 'de', 'fr', 'pt_BR'];
  for (const loc of locales) {
    const msgPath = path.join(rootDir, 'extension', '_locales', loc, 'messages.json');
    assert.ok(fs.existsSync(msgPath), `Missing locale ${loc}`);
    const msgs = JSON.parse(fs.readFileSync(msgPath, 'utf8'));
    assert.ok(msgs.extName?.message?.length > 0);
    assert.ok(msgs.extName.message.length <= 45, `${loc} extName exceeds 45 chars (${msgs.extName.message.length})`);
    assert.ok(msgs.extDescription?.message?.length > 10);
    assert.ok(msgs.extDescription.message.length <= 132, `${loc} extDescription exceeds 132 chars (${msgs.extDescription.message.length})`);
  }
});

test('compliance guardrails: no vendor-specific selectors or circumvention copy', () => {
  const recipeSource = JSON.stringify(STARTER_RECIPES).toLowerCase();
  for (const banned of ['s-search-result', 'a-offscreen', 's-pagination-next', 'b_algo', 'vwic3b', 'pnnext', 'sb_pagn', 'autohome', 'dongchedi']) {
    assert.ok(!recipeSource.includes(banned), `STARTER_RECIPES must not hardcode vendor selector: ${banned}`);
  }

  const i18nSource = fs.readFileSync(path.join(rootDir, 'extension', 'src', 'lib', 'i18n.js'), 'utf8').toLowerCase();
  const htmlSource = fs.readFileSync(path.join(rootDir, 'extension', 'src', 'sidepanel', 'sidepanel.html'), 'utf8').toLowerCase();
  for (const banned of ['anti-block', '防封', '429', 'burning your home ip']) {
    assert.ok(!i18nSource.includes(banned), `i18n.js must not contain circumvention wording: ${banned}`);
    assert.ok(!htmlSource.includes(banned), `sidepanel.html must not contain circumvention wording: ${banned}`);
  }
  assert.ok(htmlSource.includes('compliancebanner'), 'sidepanel.html must include compliance notice banner');
  assert.ok(fs.existsSync(path.join(rootDir, 'LICENSE')), 'Root LICENSE file must exist');
});

test('compliance gate covers preview extraction, pickers, crawl, and exports; price selector avoids meta shadowing', () => {
  const sidepanelSrc = fs.readFileSync(path.join(rootDir, 'extension', 'src', 'sidepanel', 'sidepanel.js'), 'utf8');
  assert.ok(sidepanelSrc.includes('async function ensureComplianceAccepted()'), 'Missing shared ensureComplianceAccepted helper');
  const guardCalls = (sidepanelSrc.match(/ensureComplianceAccepted\(\)/g) || []).length;
  assert.ok(guardCalls >= 9, `Expected ensureComplianceAccepted() to guard crawl, detect, preview, highlight, pick, and 4 exports (found ${guardCalls} occurrences)`);

  const catalogRecipe = STARTER_RECIPES.find((r) => r.id === 'starter_ecommerce');
  assert.ok(catalogRecipe, 'starter_ecommerce recipe must exist');
  const priceField = catalogRecipe.fields.find((f) => f.name === 'price');
  assert.ok(priceField, 'starter_ecommerce must include price field');
  assert.ok(!/(^|,\s*)\[itemprop="price"\]/.test(priceField.selector), 'Bare [itemprop="price"] can match hidden <meta> tags before visible prices');
  assert.ok(priceField.selector.includes(':not(meta)[itemprop="price"]'), 'Expected :not(meta)[itemprop="price"] in catalog price selector');

  const agentSrc = fs.readFileSync(path.join(rootDir, 'extension', 'src', 'content', 'scraper-agent.js'), 'utf8');
  assert.ok(agentSrc.includes("target.getAttribute('content')"), 'scraper-agent.js should support content attribute fallback for price');
});
