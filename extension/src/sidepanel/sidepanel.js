import {
  deduplicateRows,
  expandUrlTemplate,
  resolveColumns,
  toCSV,
  toJSON,
  toMarkdownTable,
  toTSV,
} from '../lib/exporters.js';
import { createTranslator, resolveLang } from '../lib/i18n.js';
import { parseBulkProxies } from '../lib/parser.js';
import { normalizeRecipe, STARTER_RECIPES } from '../lib/recipe.js';
import { getLocalState, setLocalFields } from '../lib/storage.js';

const $ = (id) => document.getElementById(id);

let lang = 'en';
let t = createTranslator('en');
let localState = null;
let stateRevision = 0;
let bootReadyResolve = null;
const bootReady = new Promise((resolve) => {
  bootReadyResolve = resolve;
});

// Scraper working state
let detectedCandidates = [];
let candidateIndex = 0;
let fields = [];
let extractedRows = [];
let pickingKind = null; // null | 'field' | 'next'

// Crawl engine state
let crawlState = 'idle'; // idle | running | paused | done
let crawlCancelToken = 0;
let pauseResolver = null;
let currentPageNum = 0;

function showToast(msg, ms = 2200) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), ms);
}

function applyTranslations() {
  t = createTranslator(lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  $('langBtn').textContent = lang === 'zh' ? 'EN' : '中文';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
  renderProxySection();
  renderRecipes();
  updateCrawlUi();
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('No active browser tab');
  if (!/^https?:\/\//i.test(tab.url || '')) {
    throw new Error(
      lang === 'zh'
        ? '当前标签页不是普通网页（无法在 chrome:// 页面运行）'
        : 'Open a regular http(s) webpage to scrape.'
    );
  }
  return tab;
}

async function sendToAgent(tabId, msg) {
  const ensure = await chrome.runtime.sendMessage({ type: 'TAB_ENSURE_AGENT', tabId });
  if (!ensure?.ok) throw new Error(ensure?.error || 'Could not inject scraper into page');
  return chrome.tabs.sendMessage(tabId, msg);
}

function renderFields() {
  const container = $('fieldsList');
  container.textContent = '';
  $('noFieldsHint').classList.toggle('hidden', fields.length > 0);

  fields.forEach((field, idx) => {
    const row = document.createElement('div');
    row.className = 'field-row';

    const nameIn = document.createElement('input');
    nameIn.className = 'input';
    nameIn.value = field.name;
    nameIn.placeholder = 'column';
    nameIn.addEventListener('input', () => {
      fields[idx].name = nameIn.value.trim() || `col_${idx + 1}`;
    });

    const selIn = document.createElement('input');
    selIn.className = 'input mono';
    selIn.value = field.selector;
    selIn.placeholder = 'CSS selector';
    selIn.addEventListener('input', () => {
      fields[idx].selector = selIn.value.trim();
    });

    const attrSel = document.createElement('select');
    attrSel.className = 'input';
    for (const opt of ['text', 'href', 'src', 'price', 'html']) {
      const o = document.createElement('option');
      o.value = opt;
      o.textContent = opt;
      if (field.attr === opt) o.selected = true;
      attrSel.appendChild(o);
    }
    attrSel.addEventListener('change', () => {
      fields[idx].attr = attrSel.value;
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'del-btn';
    del.textContent = '×';
    del.addEventListener('click', () => {
      fields.splice(idx, 1);
      renderFields();
    });

    row.append(nameIn, selIn, attrSel, del);
    container.appendChild(row);
  });
}

function renderPreview() {
  const table = $('previewTable');
  const thead = table.querySelector('thead');
  const tbody = table.querySelector('tbody');
  thead.textContent = '';
  tbody.textContent = '';

  const declared = fields.map((f) => f.name);
  const cols = resolveColumns(extractedRows, declared);
  $('crawlStatsText').textContent = `${extractedRows.length} ${t('rowsExtracted')}${
    currentPageNum > 0 ? ` · ${t('pageProgress')} ${currentPageNum}` : ''
  }`;

  if (!cols.length || !extractedRows.length) return;

  const hr = document.createElement('tr');
  for (const col of cols) {
    const th = document.createElement('th');
    th.textContent = col;
    hr.appendChild(th);
  }
  thead.appendChild(hr);

  const slice = extractedRows.slice(0, 60);
  for (const rowObj of slice) {
    const tr = document.createElement('tr');
    for (const col of cols) {
      const td = document.createElement('td');
      const v = rowObj[col] == null ? '' : String(rowObj[col]);
      td.textContent = v;
      td.title = v;
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

function updateCrawlUi() {
  const running = crawlState === 'running';
  const paused = crawlState === 'paused';
  $('startCrawlBtn').classList.toggle('hidden', running || paused);
  $('pauseCrawlBtn').classList.toggle('hidden', !(running || paused));
  $('stopCrawlBtn').classList.toggle('hidden', !(running || paused));
  $('pauseCrawlBtn').textContent = paused ? t('resumeCrawl') : t('pauseCrawl');

  const pill = $('crawlStatusText');
  pill.className = 'status-pill';
  if (running) {
    pill.textContent = t('statusRunning');
    pill.classList.add('running');
  } else if (paused) {
    pill.textContent = t('statusPaused');
    pill.classList.add('paused');
  } else if (crawlState === 'done') {
    pill.textContent = t('statusDone');
    pill.classList.add('done');
  } else {
    pill.textContent = t('statusIdle');
  }

  $('pickFieldBtn').classList.toggle('btn-picking', pickingKind === 'field');
  $('pickFieldBtn').textContent = pickingKind === 'field' ? t('cancelPick') : t('pickFieldBtn');
  $('pickNextBtn').classList.toggle('btn-picking', pickingKind === 'next');
  $('pickNextBtn').textContent = pickingKind === 'next' ? t('cancelPick') : t('pickNextBtn');
}

function updateModeVisibility() {
  const mode = $('crawlModeSelect').value;
  $('nextSelectorGroup').classList.toggle('hidden', mode !== 'next_button');
  $('urlPatternGroup').classList.toggle('hidden', mode !== 'url_pattern');
}

function buildCurrentRecipe() {
  return {
    rowSelector: $('rowSelectorInput').value.trim(),
    fields: fields.filter((f) => f.selector),
    mode: $('crawlModeSelect').value,
    nextSelector: $('nextSelectorInput').value.trim(),
    urlPattern: $('urlPatternInput').value.trim(),
    maxPages: Math.max(1, Math.min(200, Number($('maxPagesInput').value) || 5)),
    delayMinMs: Math.round((Number($('delayMinInput').value) || 1.5) * 1000),
    delayMaxMs: Math.round((Number($('delayMaxInput').value) || 3.0) * 1000),
    dedupe: $('dedupeCheck').checked,
  };
}

function loadRecipeIntoUi(recipe) {
  $('rowSelectorInput').value = recipe.rowSelector || '';
  fields = (recipe.fields || []).map((f) => ({ ...f }));
  $('crawlModeSelect').value = recipe.mode || 'single';
  $('nextSelectorInput').value = recipe.nextSelector || '';
  $('urlPatternInput').value = recipe.urlPattern || '';
  $('maxPagesInput').value = String(recipe.maxPages || 5);
  $('delayMinInput').value = String(((recipe.delayMinMs || 1500) / 1000).toFixed(1));
  $('delayMaxInput').value = String(((recipe.delayMaxMs || 3000) / 1000).toFixed(1));
  $('dedupeCheck').checked = recipe.dedupe !== false;
  updateModeVisibility();
  renderFields();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function randomDelay(minMs, maxMs) {
  const lo = Math.max(300, Math.min(minMs, maxMs));
  const hi = Math.max(lo, maxMs);
  return Math.floor(lo + Math.random() * (hi - lo));
}

async function waitWhilePaused(token) {
  while (crawlState === 'paused' && crawlCancelToken === token) {
    await new Promise((resolve) => {
      pauseResolver = resolve;
    });
  }
}

async function ensureComplianceAccepted() {
  await bootReady;
  if (localState?.complianceAccepted) return true;
  const banner = $('complianceBanner');
  banner?.classList.remove('hidden');
  banner?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  showToast(
    lang === 'zh'
      ? '请先确认上方合规使用提示后再提取或导出数据'
      : 'Please confirm the lawful-use notice above before extracting or exporting'
  );
  return false;
}

async function runCrawl() {
  if (!(await ensureComplianceAccepted())) return;

  const recipe = buildCurrentRecipe();
  if (!recipe.fields.length) {
    showToast(lang === 'zh' ? '请先探测列表或点选至少 1 个字段' : 'Auto-detect a list or pick at least 1 field first');
    return;
  }

  let tab;
  try {
    tab = await getActiveTab();
  } catch (err) {
    showToast(err.message);
    return;
  }

  const token = ++crawlCancelToken;
  crawlState = 'running';
  currentPageNum = 0;
  extractedRows = [];
  $('blockedBanner').classList.add('hidden');
  updateCrawlUi();
  renderPreview();

  const rotateEnabled = $('rotateEnabledCheck').checked;
  const rotateEvery = Math.max(1, Number($('rotateEveryInput').value) || 3);

  const appendRows = (rows) => {
    extractedRows = recipe.dedupe
      ? deduplicateRows([...extractedRows, ...rows])
      : [...extractedRows, ...rows];
    renderPreview();
  };

  try {
    if (recipe.mode === 'url_pattern') {
      const urls = expandUrlTemplate(recipe.urlPattern, recipe.maxPages);
      if (!urls.length) {
        showToast(lang === 'zh' ? '请填写有效的 URL 或 {1..10} 模板' : 'Enter valid URLs or a {1..10} pattern');
        crawlState = 'idle';
        updateCrawlUi();
        return;
      }
      for (let i = 0; i < urls.length; i++) {
        if (crawlCancelToken !== token) break;
        await waitWhilePaused(token);
        if (crawlCancelToken !== token) break;

        if (i > 0 && rotateEnabled && i % rotateEvery === 0 && localState?.activeProxy) {
          await chrome.runtime.sendMessage({ type: 'PROXY_ROTATE' });
          await refreshState();
        }
        currentPageNum = i + 1;
        await chrome.runtime.sendMessage({ type: 'TAB_NAVIGATE', tabId: tab.id, url: urls[i] });
        await sleep(600);
        const res = await sendToAgent(tab.id, { type: 'AGENT_EXTRACT_PAGE', recipe });
        if (res?.blocked) {
          $('blockedBanner').classList.remove('hidden');
          crawlState = 'paused';
          updateCrawlUi();
          await waitWhilePaused(token);
          if (crawlCancelToken !== token) break;
          $('blockedBanner').classList.add('hidden');
          i--; // retry same page after user resumes manually
          continue;
        }
        if (res?.rows?.length) appendRows(res.rows);
        if (i < urls.length - 1) {
          await sleep(randomDelay(recipe.delayMinMs, recipe.delayMaxMs));
        }
      }
    } else {
      const maxSteps = recipe.mode === 'single' ? 1 : recipe.maxPages;
      for (let step = 1; step <= maxSteps; step++) {
        if (crawlCancelToken !== token) break;
        await waitWhilePaused(token);
        if (crawlCancelToken !== token) break;

        currentPageNum = step;
        const res = await sendToAgent(tab.id, { type: 'AGENT_EXTRACT_PAGE', recipe });
        if (res?.blocked) {
          $('blockedBanner').classList.remove('hidden');
          crawlState = 'paused';
          updateCrawlUi();
          await waitWhilePaused(token);
          if (crawlCancelToken !== token) break;
          $('blockedBanner').classList.add('hidden');
          step--;
          continue;
        }
        if (res?.rows?.length) appendRows(res.rows);

        if (step >= maxSteps) break;

        if (rotateEnabled && step % rotateEvery === 0 && localState?.activeProxy) {
          await chrome.runtime.sendMessage({ type: 'PROXY_ROTATE' });
          await refreshState();
        }

        if (recipe.mode === 'infinite_scroll') {
          const sc = await sendToAgent(tab.id, {
            type: 'AGENT_SCROLL_MORE',
            rowSelector: recipe.rowSelector,
          });
          if (!sc?.grew) break;
          await sleep(randomDelay(recipe.delayMinMs, recipe.delayMaxMs));
        } else if (recipe.mode === 'next_button') {
          const clicked = await sendToAgent(tab.id, {
            type: 'AGENT_CLICK_NEXT',
            selector: recipe.nextSelector,
          });
          if (!clicked?.clicked) {
            showToast(clicked?.reason || 'Reached last page');
            break;
          }
          await sleep(randomDelay(recipe.delayMinMs, recipe.delayMaxMs));
        }
      }
    }

    if (crawlCancelToken === token) {
      crawlState = 'done';
      updateCrawlUi();
      showToast(
        lang === 'zh'
          ? `采集完成：共 ${extractedRows.length} 条数据`
          : `Done: ${extractedRows.length} rows extracted`
      );
    }
  } catch (err) {
    crawlState = 'idle';
    updateCrawlUi();
    showToast(err?.message || String(err), 3500);
  }
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Proxy Tab ----------

function renderProxySection() {
  if (!localState) return;
  const active = localState.activeProxy;
  const pill = $('proxyPill');
  pill.classList.toggle('pill-active', Boolean(active));
  $('proxyPillText').textContent = active ? t('proxyActiveBadge') : t('directBadge');

  const box = $('activeProxyBox');
  box.textContent = '';
  box.classList.toggle('on', Boolean(active));
  $('disconnectProxyBtn').classList.toggle('hidden', !active);

  if (active) {
    const title = document.createElement('strong');
    title.textContent = `${active.protocol.toUpperCase()} · ${active.name}`;
    const sub = document.createElement('div');
    sub.className = 'mono';
    sub.style.marginTop = '2px';
    sub.textContent = `${active.host}:${active.port}`;
    box.append(title, sub);
  } else {
    const p = document.createElement('p');
    p.className = 'muted-hint';
    p.textContent = t('proxyDirectNote');
    box.appendChild(p);
  }

  if (localState.lastExitCheck?.ip) {
    $('exitIpLine').classList.remove('hidden');
    $('exitIpLine').textContent = `Exit IP: ${localState.lastExitCheck.ip} (${localState.lastExitCheck.latencyMs}ms)`;
  }

  const pool = localState.proxyPool || [];
  $('poolCountBadge').textContent = String(pool.length);
  $('poolEmptyHint').classList.toggle('hidden', pool.length > 0);
  const list = $('proxyPoolList');
  list.textContent = '';

  pool.forEach((item) => {
    const isAct = active && active.id === item.id;
    const row = document.createElement('div');
    row.className = `list-item${isAct ? ' active-item' : ''}`;

    const main = document.createElement('div');
    main.className = 'list-item-main';
    const strong = document.createElement('strong');
    strong.textContent = item.remark || `${item.host}:${item.port}`;
    const span = document.createElement('span');
    span.className = 'mono';
    span.textContent = `${item.protocol.toUpperCase()} · ${item.host}:${item.port}${item.username ? ' · auth' : ''}`;
    main.append(strong, span);

    const actions = document.createElement('div');
    actions.className = 'list-item-actions';

    const useBtn = document.createElement('button');
    useBtn.type = 'button';
    useBtn.className = `btn btn-xs ${isAct ? 'btn-secondary' : 'btn-primary'}`;
    useBtn.textContent = isAct ? t('activeLabel') : t('connectBtn');
    useBtn.disabled = Boolean(isAct);
    useBtn.addEventListener('click', async () => {
      await chrome.runtime.sendMessage({ type: 'PROXY_APPLY', proxy: item });
      await refreshState();
      showToast(`${t('proxyActiveBadge')}: ${item.host}:${item.port}`);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'del-btn';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', async () => {
      const nextPool = pool.filter((p) => p.id !== item.id);
      if (isAct) await chrome.runtime.sendMessage({ type: 'PROXY_CLEAR' });
      await setLocalFields({ proxyPool: nextPool });
      await refreshState();
    });

    actions.append(useBtn, delBtn);
    row.append(main, actions);
    list.appendChild(row);
  });
}

// ---------- Recipes Tab ----------

function renderRecipes() {
  if (!localState) return;
  const saved = localState.savedRecipes || [];
  $('recipesEmptyHint').classList.toggle('hidden', saved.length > 0);
  const savedList = $('savedRecipesList');
  savedList.textContent = '';

  saved.forEach((rcp) => {
    const row = document.createElement('div');
    row.className = 'list-item';
    const main = document.createElement('div');
    main.className = 'list-item-main';
    const strong = document.createElement('strong');
    strong.textContent = rcp.name;
    const span = document.createElement('span');
    span.textContent = `${rcp.domain || 'Custom'} · ${rcp.fields.length} cols · ${rcp.mode}`;
    main.append(strong, span);

    const actions = document.createElement('div');
    actions.className = 'list-item-actions';
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn btn-xs btn-primary';
    loadBtn.textContent = t('useTemplate');
    loadBtn.addEventListener('click', () => {
      loadRecipeIntoUi(rcp);
      switchTab('extract');
      showToast(rcp.name);
    });
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'del-btn';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', async () => {
      await setLocalFields({ savedRecipes: saved.filter((r) => r.id !== rcp.id) });
      await refreshState();
    });
    actions.append(loadBtn, delBtn);
    row.append(main, actions);
    savedList.appendChild(row);
  });

  const starters = $('starterRecipesList');
  starters.textContent = '';
  STARTER_RECIPES.forEach((rcp) => {
    const row = document.createElement('div');
    row.className = 'list-item';
    const main = document.createElement('div');
    main.className = 'list-item-main';
    const strong = document.createElement('strong');
    strong.textContent = rcp.name;
    const span = document.createElement('span');
    span.textContent = `${rcp.domain} · ${rcp.fields.length} cols`;
    main.append(strong, span);

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn btn-xs btn-secondary';
    loadBtn.textContent = t('useTemplate');
    loadBtn.addEventListener('click', () => {
      loadRecipeIntoUi(rcp);
      switchTab('extract');
      showToast(rcp.name);
    });
    row.append(main, loadBtn);
    starters.appendChild(row);
  });
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.panel').forEach((p) => {
    p.classList.toggle('active', p.id === `panel-${tabName}`);
  });
}

async function refreshState() {
  const rev = ++stateRevision;
  const nextState = await getLocalState();
  if (rev !== stateRevision) return;
  localState = nextState;
  $('complianceBanner')?.classList.toggle('hidden', Boolean(localState.complianceAccepted));
  $('rotateEnabledCheck').checked = Boolean(localState.rotation?.enabled);
  $('rotateEveryInput').value = String(localState.rotation?.everyPages || 3);
  renderProxySection();
  renderRecipes();
}

// ---------- Event Listeners ----------

$('acceptComplianceBtn')?.addEventListener('click', async () => {
  const btn = $('acceptComplianceBtn');
  if (btn) btn.disabled = true;
  try {
    await bootReady;
    await setLocalFields({ complianceAccepted: true });
    await refreshState();
    showToast(lang === 'zh' ? '已确认合规使用规范' : 'Lawful-use notice acknowledged');
  } catch (err) {
    showToast(err?.message || String(err));
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
});

$('proxyPill').addEventListener('click', () => switchTab('proxy'));

$('langBtn').addEventListener('click', async () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  await setLocalFields({ language: lang });
  applyTranslations();
});

$('crawlModeSelect').addEventListener('change', updateModeVisibility);

$('detectBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  try {
    const tab = await getActiveTab();
    const res = await sendToAgent(tab.id, { type: 'AGENT_DETECT_LISTS' });
    detectedCandidates = res?.candidates || [];
    candidateIndex = 0;
    if (!detectedCandidates.length) {
      $('candidateBar').classList.add('hidden');
      showToast(lang === 'zh' ? '未探测到重复列表，请用「+ 点选页面元素」手动选择' : 'No repeating list found — use "+ Pick Element"');
      return;
    }
    await applyCandidate(0);
  } catch (err) {
    showToast(err.message);
  }
});

async function applyCandidate(idx) {
  if (!(await ensureComplianceAccepted())) return;
  const c = detectedCandidates[idx];
  if (!c) return;
  $('candidateBar').classList.remove('hidden');
  $('candidateLabel').textContent = `${idx + 1}/${detectedCandidates.length} · ${c.label}`;
  $('rowSelectorInput').value = c.rowSelector;
  fields = c.fields.map((f) => ({ ...f }));
  renderFields();
  try {
    const tab = await getActiveTab();
    await sendToAgent(tab.id, { type: 'AGENT_HIGHLIGHT_ROWS', selector: c.rowSelector });
    const preview = await sendToAgent(tab.id, { type: 'AGENT_EXTRACT_PAGE', recipe: buildCurrentRecipe() });
    if (preview?.rows) {
      extractedRows = preview.rows;
      currentPageNum = 1;
      renderPreview();
    }
  } catch {}
}

$('nextCandidateBtn').addEventListener('click', () => {
  if (!detectedCandidates.length) return;
  candidateIndex = (candidateIndex + 1) % detectedCandidates.length;
  void applyCandidate(candidateIndex);
});

$('highlightBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  try {
    const tab = await getActiveTab();
    const res = await sendToAgent(tab.id, {
      type: 'AGENT_HIGHLIGHT_ROWS',
      selector: $('rowSelectorInput').value.trim(),
    });
    showToast(`${res?.count || 0} matched`);
  } catch (err) {
    showToast(err.message);
  }
});

async function togglePick(kind) {
  if (!(await ensureComplianceAccepted())) return;
  try {
    const tab = await getActiveTab();
    if (pickingKind === kind) {
      pickingKind = null;
      await sendToAgent(tab.id, { type: 'AGENT_STOP_PICK' });
    } else {
      pickingKind = kind;
      await sendToAgent(tab.id, {
        type: 'AGENT_START_PICK',
        kind,
        rowSelector: $('rowSelectorInput').value.trim(),
      });
    }
    updateCrawlUi();
  } catch (err) {
    pickingKind = null;
    updateCrawlUi();
    showToast(err.message);
  }
}

$('pickFieldBtn').addEventListener('click', () => void togglePick('field'));
$('pickNextBtn').addEventListener('click', () => void togglePick('next'));

$('addFieldManualBtn').addEventListener('click', () => {
  fields.push({ name: `col_${fields.length + 1}`, selector: '', attr: 'text' });
  renderFields();
});

$('startCrawlBtn').addEventListener('click', () => void runCrawl());
$('pauseCrawlBtn').addEventListener('click', () => {
  if (crawlState === 'running') {
    crawlState = 'paused';
  } else if (crawlState === 'paused') {
    crawlState = 'running';
    if (pauseResolver) {
      const r = pauseResolver;
      pauseResolver = null;
      r();
    }
  }
  updateCrawlUi();
});
$('stopCrawlBtn').addEventListener('click', () => {
  crawlCancelToken++;
  crawlState = 'idle';
  if (pauseResolver) {
    const r = pauseResolver;
    pauseResolver = null;
    r();
  }
  updateCrawlUi();
});

$('clearDataBtn').addEventListener('click', () => {
  extractedRows = [];
  currentPageNum = 0;
  renderPreview();
});

// Exports
$('exportCsvBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  if (!extractedRows.length) return;
  const csv = toCSV(extractedRows, fields.map((f) => f.name));
  downloadFile(csv, `ipcrazy-scrape-${Date.now()}.csv`, 'text/csv;charset=utf-8');
});

$('exportJsonBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  if (!extractedRows.length) return;
  downloadFile(toJSON(extractedRows), `ipcrazy-scrape-${Date.now()}.json`, 'application/json');
});

$('copyTsvBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  if (!extractedRows.length) return;
  const tsv = toTSV(extractedRows, fields.map((f) => f.name));
  await navigator.clipboard.writeText(tsv);
  showToast(t('copiedToast'));
});

$('exportMdBtn').addEventListener('click', async () => {
  if (!(await ensureComplianceAccepted())) return;
  if (!extractedRows.length) return;
  const md = toMarkdownTable(extractedRows, fields.map((f) => f.name));
  downloadFile(md, `ipcrazy-scrape-${Date.now()}.md`, 'text/markdown;charset=utf-8');
});

// Rotation settings persistence
async function saveRotationSettings() {
  await setLocalFields({
    rotation: {
      enabled: $('rotateEnabledCheck').checked,
      everyPages: Math.max(1, Number($('rotateEveryInput').value) || 3),
      mode: 'auto',
    },
  });
}
$('rotateEnabledCheck').addEventListener('change', () => void saveRotationSettings());
$('rotateEveryInput').addEventListener('change', () => void saveRotationSettings());

// Proxy actions
$('addProxyBtn').addEventListener('click', async () => {
  const raw = $('smartPasteInput').value.trim();
  if (!raw) return;
  const parsed = parseBulkProxies(raw);
  if (!parsed.items.length) {
    showToast(lang === 'zh' ? '未识别到有效代理格式' : 'No valid proxy format detected');
    return;
  }
  const existing = localState?.proxyPool || [];
  const added = parsed.items.map((p) => ({
    ...p,
    id: `px_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
  }));
  const merged = [...added, ...existing];
  await setLocalFields({ proxyPool: merged });
  await chrome.runtime.sendMessage({ type: 'PROXY_APPLY', proxy: added[0] });
  $('smartPasteInput').value = '';
  await refreshState();
  showToast(
    lang === 'zh'
      ? `已添加 ${added.length} 条代理并启用第 1 条`
      : `Added ${added.length} proxy(ies) & connected`
  );
});

$('disconnectProxyBtn').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'PROXY_CLEAR' });
  await refreshState();
  showToast(t('directBadge'));
});

$('checkIpBtn').addEventListener('click', async () => {
  $('exitIpLine').classList.remove('hidden');
  $('exitIpLine').textContent = lang === 'zh' ? '正在检测出口 IP…' : 'Checking exit IP…';
  const res = await chrome.runtime.sendMessage({ type: 'PROXY_CHECK_IP' });
  if (res?.ok && res.ip) {
    $('exitIpLine').textContent = `Exit IP: ${res.ip} (${res.latencyMs}ms)`;
  } else {
    $('exitIpLine').textContent = `Error: ${res?.error || 'Failed to reach ipcrazy.com/api/v1/ip'}`;
  }
});

$('rotateIpBtn').addEventListener('click', async () => {
  const res = await chrome.runtime.sendMessage({ type: 'PROXY_ROTATE' });
  await refreshState();
  if (res?.rotated) {
    showToast(
      lang === 'zh'
        ? `已切换出口 IP（策略: ${res.strategy}）`
        : `Rotated exit IP (${res.strategy})`
    );
  } else {
    showToast(
      lang === 'zh'
        ? '请先配置动态会话代理或添加多条代理组成轮换池'
        : 'Add a dynamic session proxy or 2+ proxies to rotate'
    );
  }
});

// Recipe actions
$('saveRecipeBtn').addEventListener('click', async () => {
  let domain = '';
  try {
    const tab = await getActiveTab();
    domain = new URL(tab.url).hostname;
  } catch {}
  const cur = buildCurrentRecipe();
  const rcp = normalizeRecipe({
    ...cur,
    name: domain ? `${domain} (${cur.fields.length} cols)` : `Recipe ${Date.now().toString(36)}`,
    domain,
  });
  if (!rcp) {
    showToast(lang === 'zh' ? '请先配置至少一个提取字段' : 'Add at least 1 field before saving');
    return;
  }
  const saved = [rcp, ...(localState?.savedRecipes || [])].slice(0, 50);
  await setLocalFields({ savedRecipes: saved });
  await refreshState();
  showToast(lang === 'zh' ? `已保存模板：${rcp.name}` : `Saved recipe: ${rcp.name}`);
});

$('exportRecipeBtn').addEventListener('click', () => {
  const rcp = normalizeRecipe({ ...buildCurrentRecipe(), name: 'IPCrazy Scraper Recipe' });
  if (!rcp) return;
  downloadFile(JSON.stringify(rcp, null, 2), `ipcrazy-recipe-${Date.now()}.json`, 'application/json');
});

$('importRecipeBtn').addEventListener('click', () => $('importRecipeFile').click());
$('importRecipeFile').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const rcp = normalizeRecipe(parsed);
    if (!rcp) throw new Error('Invalid recipe JSON');
    const saved = [rcp, ...(localState?.savedRecipes || [])].slice(0, 50);
    await setLocalFields({ savedRecipes: saved });
    loadRecipeIntoUi(rcp);
    await refreshState();
    switchTab('extract');
    showToast(`Imported: ${rcp.name}`);
  } catch (err) {
    showToast(err.message);
  } finally {
    e.target.value = '';
  }
});

// Messages from in-page picker
chrome.runtime.onMessage.addListener((msg) => {
  if (!msg?.type) return;
  if (msg.type === 'SCRAPER_PICK_CANCELLED') {
    pickingKind = null;
    updateCrawlUi();
    return;
  }
  if (msg.type === 'SCRAPER_PICKED') {
    pickingKind = null;
    if (msg.kind === 'next') {
      $('nextSelectorInput').value = msg.selector || '';
      $('crawlModeSelect').value = 'next_button';
      updateModeVisibility();
      showToast(`Next: ${msg.selector}`);
    } else if (msg.kind === 'field' && msg.field) {
      if (msg.rowSelector && !$('rowSelectorInput').value.trim()) {
        $('rowSelectorInput').value = msg.rowSelector;
      }
      // Ensure unique column name
      let name = msg.field.name || 'field';
      let suffix = 2;
      while (fields.some((f) => f.name === name)) {
        name = `${msg.field.name}_${suffix++}`;
      }
      fields.push({ ...msg.field, name });
      renderFields();
      showToast(`+ ${name} (${msg.field.attr})`);
    }
    updateCrawlUi();
  }
});

// Boot
(async () => {
  try {
    await refreshState();
    lang = resolveLang(localState?.language);
    applyTranslations();
    renderFields();
    renderPreview();
  } finally {
    bootReadyResolve?.();
  }
})();
