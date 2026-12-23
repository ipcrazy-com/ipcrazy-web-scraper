/**
 * IPCrazy Web Scraper — On-Demand Content Script Agent
 *
 * Injected via chrome.scripting.executeScript only when the user opens the Side Panel
 * and runs Auto-Detect, Pick Element, or Crawl on the active tab.
 * Never bypasses CAPTCHAs or login walls — pauses cleanly if verification is detected.
 */
(() => {
  if (window.__IPCRAZY_SCRAPER_AGENT_LOADED__) return;
  window.__IPCRAZY_SCRAPER_AGENT_LOADED__ = true;

  const HIGHLIGHT_STYLE_ID = '__ipcrazy_scraper_styles__';
  const OVERLAY_ID = '__ipcrazy_picker_overlay__';
  const TOOLTIP_ID = '__ipcrazy_picker_tooltip__';

  let pickMode = null; // null | { kind: 'field' | 'next', rowSelector: string }
  let lastHovered = null;

  function ensureStyles() {
    if (document.getElementById(HIGHLIGHT_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = HIGHLIGHT_STYLE_ID;
    style.textContent = `
      [data-ipcrazy-row-hl="1"] {
        outline: 2px dashed #2563eb !important;
        outline-offset: 2px !important;
        background-color: rgba(37, 99, 235, 0.06) !important;
      }
      #${OVERLAY_ID} {
        position: fixed;
        pointer-events: none;
        z-index: 2147483646;
        border: 2px solid #2563eb;
        background: rgba(37, 99, 235, 0.14);
        border-radius: 4px;
        transition: all 60ms ease-out;
        box-sizing: border-box;
      }
      #${TOOLTIP_ID} {
        position: fixed;
        pointer-events: none;
        z-index: 2147483647;
        background: #0b1c36;
        color: #f8fafc;
        border: 1px solid #3b82f6;
        border-radius: 6px;
        padding: 4px 8px;
        font: 600 11.5px/1.35 system-ui, -apple-system, sans-serif;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        max-width: 340px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function clearRowHighlights() {
    document.querySelectorAll('[data-ipcrazy-row-hl]').forEach((el) => {
      el.removeAttribute('data-ipcrazy-row-hl');
    });
  }

  function highlightRows(selector) {
    ensureStyles();
    clearRowHighlights();
    if (!selector) return 0;
    try {
      const nodes = document.querySelectorAll(selector);
      let count = 0;
      nodes.forEach((el) => {
        if (count < 200) el.setAttribute('data-ipcrazy-row-hl', '1');
        count++;
      });
      return count;
    } catch {
      return 0;
    }
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0;
  }

  function cleanClasses(el) {
    if (!el || !el.classList) return [];
    return Array.from(el.classList).filter((c) => {
      if (!c || c.length > 40) return false;
      if (/^(active|selected|hover|focus|open|show|visible|hidden|is-|has-|js-|ng-|v-)/i.test(c)) return false;
      if (/[0-9a-f]{7,}/i.test(c)) return false; // skip hashed CSS-in-JS classes
      if (/^css-|^sc-|^jsx-|^emotion-/i.test(c)) return false;
      return /^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(c);
    });
  }

  function cssEscape(str) {
    if (typeof CSS !== 'undefined' && CSS.escape) return CSS.escape(str);
    return String(str).replace(/([^\w-])/g, '\\$1');
  }

  function buildElementSelector(el, root = document) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id && root === document && /^[a-zA-Z][\w-]{1,36}$/.test(el.id) && !/[0-9]{5,}/.test(el.id)) {
      const idSel = `#${cssEscape(el.id)}`;
      if (document.querySelectorAll(idSel).length === 1) return idSel;
    }
    const parts = [];
    let cur = el;
    let depth = 0;
    while (cur && cur.nodeType === 1 && cur !== root && cur !== document.body && depth < 5) {
      const tag = cur.tagName.toLowerCase();
      const cls = cleanClasses(cur).slice(0, 2);
      let seg = tag;
      if (cls.length) {
        seg += '.' + cls.map(cssEscape).join('.');
      } else if (cur.parentElement) {
        const sameTag = Array.from(cur.parentElement.children).filter(
          (c) => c.tagName === cur.tagName
        );
        if (sameTag.length > 1) {
          const idx = sameTag.indexOf(cur) + 1;
          seg += `:nth-of-type(${idx})`;
        }
      }
      parts.unshift(seg);
      const candidate = parts.join(' > ');
      try {
        if (root.querySelectorAll(candidate).length === 1) {
          return candidate;
        }
      } catch {
        // continue climbing
      }
      cur = cur.parentElement;
      depth++;
    }
    return parts.join(' > ');
  }

  function buildRelativeSelector(el, rowEl) {
    if (!el || !rowEl || el === rowEl) return ':scope';
    const tag = el.tagName.toLowerCase();
    const cls = cleanClasses(el).slice(0, 2);
    if (cls.length) {
      const direct = `${tag}.${cls.map(cssEscape).join('.')}`;
      try {
        if (rowEl.querySelectorAll(direct).length === 1) return direct;
      } catch {}
    }
    if (['h1', 'h2', 'h3', 'h4', 'img', 'time'].includes(tag)) {
      if (rowEl.querySelectorAll(tag).length === 1) return tag;
    }
    if (tag === 'a' && rowEl.querySelectorAll('a[href]').length === 1) {
      return 'a[href]';
    }
    return buildElementSelector(el, rowEl) || tag;
  }

  function extractValue(rowEl, field) {
    let target = null;
    if (!field.selector || field.selector === ':scope') {
      target = rowEl;
    } else {
      try {
        target = rowEl.querySelector(field.selector);
      } catch {
        return '';
      }
    }
    if (!target) return '';

    if (field.attr === 'href') {
      const a = target.tagName === 'A' ? target : target.querySelector('a[href]') || target.closest('a[href]');
      const raw = a ? a.getAttribute('href') : target.getAttribute('href');
      if (!raw) return '';
      try {
        return new URL(raw, location.href).href;
      } catch {
        return raw;
      }
    }
    if (field.attr === 'src') {
      const img = target.tagName === 'IMG' ? target : target.querySelector('img');
      const raw = img ? img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src') : target.getAttribute('src');
      if (!raw) return '';
      try {
        return new URL(raw, location.href).href;
      } catch {
        return raw;
      }
    }
    if (field.attr === 'html') {
      return target.innerHTML.trim().slice(0, 2000);
    }
    const rawText = (target.innerText || target.textContent || '').replace(/\s+/g, ' ').trim();
    if (field.attr === 'price') {
      const text = rawText || String(target.getAttribute('content') || target.getAttribute('value') || '').trim();
      const m = text.match(/[$€£¥₹]?\s?\d[\d,.]*(?:\.\d{1,2})?/);
      return m ? m[0].trim() : text;
    }
    return rawText;
  }

  function inferFieldsForRows(rows) {
    const sample = rows.slice(0, 8);
    const fields = [];
    const seenSel = new Set();

    const tryAdd = (name, selector, attr) => {
      const key = `${selector}::${attr}`;
      if (seenSel.has(key)) return;
      let hits = 0;
      for (const r of sample) {
        if (extractValue(r, { selector, attr })) hits++;
      }
      if (hits >= Math.max(1, Math.ceil(sample.length * 0.4))) {
        seenSel.add(key);
        fields.push({ name, selector, attr });
      }
    };

    // Check if rows are HTML table rows
    if (sample[0] && sample[0].tagName === 'TR') {
      const table = sample[0].closest('table');
      const headers = table
        ? Array.from(table.querySelectorAll('thead th, tr:first-child th')).map((th) =>
            (th.innerText || '').trim().replace(/\s+/g, '_').slice(0, 32)
          )
        : [];
      const maxCols = Math.min(
        10,
        Math.max(...sample.map((tr) => tr.querySelectorAll('td').length), 0)
      );
      for (let i = 1; i <= maxCols; i++) {
        const colName = headers[i - 1] || `col_${i}`;
        tryAdd(colName, `td:nth-child(${i})`, 'text');
      }
      tryAdd('link', 'a[href]', 'href');
      return fields;
    }

    // Generic repeating cards / items
    for (const hSel of ['h1', 'h2', 'h3', 'h4', '[class*="title"]', '[class*="name"]']) {
      tryAdd('title', hSel, 'text');
      if (fields.some((f) => f.name === 'title')) break;
    }
    for (const pSel of ['[class*="price"]', '.price', '[data-price]']) {
      tryAdd('price', pSel, 'price');
      if (fields.some((f) => f.name === 'price')) break;
    }
    tryAdd('url', 'a[href]', 'href');
    tryAdd('image', 'img', 'src');
    for (const dSel of ['p', '[class*="desc"]', '[class*="summary"]', '[class*="subtitle"]']) {
      tryAdd('description', dSel, 'text');
      if (fields.some((f) => f.name === 'description')) break;
    }
    if (fields.length === 0) {
      tryAdd('text', ':scope', 'text');
    }
    return fields.slice(0, 8);
  }

  function detectLists() {
    const candidates = [];
    const seenSelectors = new Set();

    // 1. HTML Tables
    document.querySelectorAll('table').forEach((table, idx) => {
      if (!isVisible(table)) return;
      const bodyRows = Array.from(table.querySelectorAll('tbody tr')).filter(
        (tr) => tr.querySelectorAll('td').length >= 1 && (tr.innerText || '').trim().length > 0
      );
      const rows = bodyRows.length >= 2
        ? bodyRows
        : Array.from(table.querySelectorAll('tr')).filter((tr) => tr.querySelectorAll('td').length >= 1);
      if (rows.length < 2) return;
      const tableSel = buildElementSelector(table) || `table:nth-of-type(${idx + 1})`;
      const rowSelector = bodyRows.length >= 2 ? `${tableSel} tbody tr` : `${tableSel} tr`;
      if (seenSelectors.has(rowSelector)) return;
      seenSelectors.add(rowSelector);
      const fields = inferFieldsForRows(rows);
      const score = rows.length * Math.max(1, fields.length) * 1.4;
      candidates.push({
        label: `Table (${rows.length} rows, ${fields.length} cols)`,
        rowSelector,
        count: rows.length,
        fields,
        score,
      });
    });

    // 2. Repeating sibling card groups
    const containers = document.querySelectorAll('main, section, ul, ol, div, article');
    const maxScan = Math.min(containers.length, 450);
    for (let i = 0; i < maxScan; i++) {
      const parent = containers[i];
      if (!isVisible(parent)) continue;
      if (parent.closest('nav, header, footer')) continue;
      const children = Array.from(parent.children).filter(
        (c) =>
          c.nodeType === 1 &&
          !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HR', 'BR'].includes(c.tagName) &&
          isVisible(c)
      );
      if (children.length < 3) continue;

      const groups = new Map();
      for (const ch of children) {
        const cls = cleanClasses(ch).slice(0, 2);
        const key = `${ch.tagName.toLowerCase()}|${cls.join('.')}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(ch);
      }

      for (const [key, items] of groups.entries()) {
        if (items.length < 3) continue;
        const avgText =
          items.reduce((sum, el) => sum + ((el.innerText || '').trim().length), 0) / items.length;
        if (avgText < 12) continue;

        const [tag, clsStr] = key.split('|');
        let rowSelector = '';
        if (clsStr) {
          const globalSel = `${tag}.${clsStr.split('.').map(cssEscape).join('.')}`;
          try {
            const matched = document.querySelectorAll(globalSel).length;
            if (matched >= items.length && matched <= items.length * 1.5) {
              rowSelector = globalSel;
            }
          } catch {}
        }
        if (!rowSelector) {
          const parentSel = buildElementSelector(parent);
          if (!parentSel) continue;
          rowSelector = clsStr
            ? `${parentSel} > ${tag}.${clsStr.split('.').map(cssEscape).join('.')}`
            : `${parentSel} > ${tag}`;
        }
        if (seenSelectors.has(rowSelector)) continue;
        seenSelectors.add(rowSelector);

        const fields = inferFieldsForRows(items);
        const linkBonus = fields.some((f) => f.attr === 'href') ? 1.25 : 1;
        const score = Math.min(items.length, 60) * Math.max(1, fields.length) * linkBonus * Math.min(avgText / 40, 2.5);
        candidates.push({
          label: `List (${items.length} items, ${fields.length} cols)`,
          rowSelector,
          count: items.length,
          fields,
          score,
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, 6);
  }

  function checkBlockedSignals() {
    const title = (document.title || '').toLowerCase();
    const bodyText = (document.body?.innerText || '').slice(0, 1500).toLowerCase();
    if (
      title.includes('just a moment') ||
      title.includes('attention required') ||
      title.includes('robot check') ||
      bodyText.includes('verify you are human') ||
      bodyText.includes('enter the characters you see below') ||
      document.querySelector('iframe[src*="challenges.cloudflare.com"], iframe[src*="recaptcha/api2"], #cf-challenge-running')
    ) {
      return { blocked: true, reason: document.title || 'Human verification detected' };
    }
    return { blocked: false };
  }

  function extractPage(recipe) {
    const block = checkBlockedSignals();
    if (block.blocked) {
      return { blocked: true, reason: block.reason, rows: [], pageUrl: location.href };
    }

    const fields = Array.isArray(recipe?.fields) ? recipe.fields : [];
    const rowSelector = String(recipe?.rowSelector || '').trim();
    if (!fields.length) return { blocked: false, rows: [], pageUrl: location.href };

    let rowNodes = [];
    if (rowSelector) {
      try {
        rowNodes = Array.from(document.querySelectorAll(rowSelector));
      } catch {
        rowNodes = [];
      }
    } else {
      rowNodes = [document.body];
    }

    const rows = [];
    for (const node of rowNodes) {
      const record = {};
      let nonEmpty = false;
      for (const f of fields) {
        const val = extractValue(node, f);
        record[f.name] = val;
        if (val) nonEmpty = true;
      }
      if (nonEmpty) {
        rows.push(record);
      }
    }

    return { blocked: false, rows, pageUrl: location.href };
  }

  function findRepeatingAncestor(el) {
    let cur = el;
    let depth = 0;
    while (cur && cur.parentElement && cur !== document.body && depth < 6) {
      const parent = cur.parentElement;
      const cls = cleanClasses(cur).slice(0, 2);
      const tag = cur.tagName.toLowerCase();
      const siblings = Array.from(parent.children).filter((s) => {
        if (s.tagName !== cur.tagName) return false;
        if (!cls.length) return true;
        return cls.every((c) => s.classList.contains(c));
      });
      if (siblings.length >= 2) {
        let rowSelector = '';
        if (cls.length) {
          const g = `${tag}.${cls.map(cssEscape).join('.')}`;
          try {
            const matched = document.querySelectorAll(g).length;
            if (matched >= siblings.length && matched <= siblings.length * 1.6) {
              rowSelector = g;
            }
          } catch {}
        }
        if (!rowSelector) {
          const pSel = buildElementSelector(parent);
          rowSelector = cls.length
            ? `${pSel} > ${tag}.${cls.map(cssEscape).join('.')}`
            : `${pSel} > ${tag}`;
        }
        return { rowEl: cur, rowSelector, count: siblings.length };
      }
      cur = parent;
      depth++;
    }
    return null;
  }

  function ensurePickerDom() {
    ensureStyles();
    let ov = document.getElementById(OVERLAY_ID);
    if (!ov) {
      ov = document.createElement('div');
      ov.id = OVERLAY_ID;
      document.documentElement.appendChild(ov);
    }
    let tip = document.getElementById(TOOLTIP_ID);
    if (!tip) {
      tip = document.createElement('div');
      tip.id = TOOLTIP_ID;
      document.documentElement.appendChild(tip);
    }
    return { ov, tip };
  }

  function removePickerDom() {
    document.getElementById(OVERLAY_ID)?.remove();
    document.getElementById(TOOLTIP_ID)?.remove();
  }

  function onMouseMove(e) {
    if (!pickMode) return;
    const target = e.target;
    if (!target || target.id === OVERLAY_ID || target.id === TOOLTIP_ID) return;
    lastHovered = target;
    const rect = target.getBoundingClientRect();
    const { ov, tip } = ensurePickerDom();
    ov.style.left = `${rect.left}px`;
    ov.style.top = `${rect.top}px`;
    ov.style.width = `${rect.width}px`;
    ov.style.height = `${rect.height}px`;

    const tag = target.tagName.toLowerCase();
    const cls = cleanClasses(target).slice(0, 2);
    const label = pickMode.kind === 'next' ? 'Next Button: ' : 'Pick: ';
    const preview = (target.innerText || '').trim().slice(0, 32);
    tip.textContent = `${label}${tag}${cls.length ? '.' + cls.join('.') : ''}${preview ? ` — "${preview}"` : ''}`;
    tip.style.left = `${Math.max(8, Math.min(window.innerWidth - 350, rect.left))}px`;
    tip.style.top = `${Math.max(8, rect.top > 34 ? rect.top - 30 : rect.bottom + 6)}px`;
  }

  function onKeyDown(e) {
    if (pickMode && e.key === 'Escape') {
      e.preventDefault();
      stopPick();
      chrome.runtime.sendMessage({ type: 'SCRAPER_PICK_CANCELLED' }).catch(() => {});
    }
  }

  function onClick(e) {
    if (!pickMode) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const target = e.target;
    const mode = pickMode;
    stopPick();

    if (mode.kind === 'next') {
      const relNext = target.closest('a[rel="next"]');
      const sel = relNext ? 'a[rel="next"]' : buildElementSelector(target);
      chrome.runtime.sendMessage({
        type: 'SCRAPER_PICKED',
        kind: 'next',
        selector: sel,
        sample: (target.innerText || target.getAttribute('aria-label') || 'Next').trim().slice(0, 40),
      }).catch(() => {});
      return;
    }

    // Field pick
    let rowSelector = mode.rowSelector || '';
    let rowEl = null;
    if (rowSelector) {
      try {
        const matchedRows = Array.from(document.querySelectorAll(rowSelector));
        rowEl = matchedRows.find((r) => r === target || r.contains(target)) || null;
      } catch {}
    }
    if (!rowEl) {
      const inferred = findRepeatingAncestor(target);
      if (inferred) {
        rowSelector = inferred.rowSelector;
        rowEl = inferred.rowEl;
      }
    }

    const fieldSelector = rowEl ? buildRelativeSelector(target, rowEl) : buildElementSelector(target);
    const tag = target.tagName.toLowerCase();
    const text = (target.innerText || '').trim();
    let attr = 'text';
    let name = 'field';

    if (tag === 'img' || (target.querySelector('img') && !text)) {
      attr = 'src';
      name = 'image';
    } else if (tag === 'a' && !text) {
      attr = 'href';
      name = 'link';
    } else if (/^[$€£¥₹]\s?\d/.test(text) || /price/i.test(target.className || '')) {
      attr = 'price';
      name = 'price';
    } else if (/^h[1-4]$/.test(tag) || /title|name|heading/i.test(target.className || '')) {
      attr = 'text';
      name = 'title';
    } else {
      attr = 'text';
      name = cleanClasses(target)[0]?.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 20) || tag;
    }

    if (rowSelector) highlightRows(rowSelector);

    chrome.runtime.sendMessage({
      type: 'SCRAPER_PICKED',
      kind: 'field',
      rowSelector,
      field: { name, selector: fieldSelector, attr },
      sample: text.slice(0, 60) || target.getAttribute('href') || target.getAttribute('src') || '',
    }).catch(() => {});
  }

  function startPick(kind, rowSelector) {
    stopPick();
    pickMode = { kind, rowSelector: rowSelector || '' };
    ensurePickerDom();
    document.addEventListener('mousemove', onMouseMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKeyDown, true);
  }

  function stopPick() {
    pickMode = null;
    lastHovered = null;
    document.removeEventListener('mousemove', onMouseMove, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKeyDown, true);
    removePickerDom();
  }

  function clickNextButton(selector) {
    if (!selector) return { clicked: false, reason: 'No next selector' };
    let el = null;
    try {
      el = document.querySelector(selector);
    } catch {
      return { clicked: false, reason: 'Invalid CSS selector' };
    }
    if (!el || !isVisible(el)) return { clicked: false, reason: 'Next button not found or hidden' };
    if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.classList.contains('disabled')) {
      return { clicked: false, reason: 'Next button disabled (last page)' };
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.click();
    return { clicked: true };
  }

  async function scrollLoadMore(rowSelector) {
    const beforeHeight = document.documentElement.scrollHeight;
    let beforeCount = 0;
    try {
      beforeCount = rowSelector ? document.querySelectorAll(rowSelector).length : 0;
    } catch {}
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    await new Promise((r) => setTimeout(r, 1400));
    const afterHeight = document.documentElement.scrollHeight;
    let afterCount = 0;
    try {
      afterCount = rowSelector ? document.querySelectorAll(rowSelector).length : 0;
    } catch {}
    return {
      grew: afterHeight > beforeHeight + 40 || afterCount > beforeCount,
      beforeCount,
      afterCount,
    };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'AGENT_PING') {
      sendResponse({ ok: true, url: location.href, title: document.title });
      return;
    }
    if (msg.type === 'AGENT_DETECT_LISTS') {
      const candidates = detectLists();
      if (candidates[0]) highlightRows(candidates[0].rowSelector);
      sendResponse({ ok: true, candidates, url: location.href, domain: location.hostname });
      return;
    }
    if (msg.type === 'AGENT_HIGHLIGHT_ROWS') {
      const count = highlightRows(msg.selector);
      sendResponse({ ok: true, count });
      return;
    }
    if (msg.type === 'AGENT_CLEAR_HIGHLIGHTS') {
      clearRowHighlights();
      stopPick();
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === 'AGENT_START_PICK') {
      startPick(msg.kind || 'field', msg.rowSelector || '');
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === 'AGENT_STOP_PICK') {
      stopPick();
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === 'AGENT_EXTRACT_PAGE') {
      sendResponse({ ok: true, ...extractPage(msg.recipe) });
      return;
    }
    if (msg.type === 'AGENT_CLICK_NEXT') {
      sendResponse({ ok: true, ...clickNextButton(msg.selector) });
      return;
    }
    if (msg.type === 'AGENT_SCROLL_MORE') {
      scrollLoadMore(msg.rowSelector).then((res) => sendResponse({ ok: true, ...res }));
      return true;
    }
  });
})();
