/**
 * IPCrazy Web Scraper — Manifest V3 Background Service Worker
 *
 * Responsibilities:
 * 1. Open Chrome Side Panel on toolbar icon click.
 * 2. Manage Chrome proxy settings (HTTP/HTTPS/SOCKS5) & automatic 407 proxy auth.
 * 3. Rotate proxy exit IPs on demand or every N scraped pages (dynamic session mutation
 *    OR round-robin across the user's saved proxy pool).
 * 4. Inject the on-demand scraper content script into the active tab and navigate tabs
 *    cleanly for URL-pattern multi-page crawls.
 */

import { rotateSessionUsername } from '../lib/parser.js';
import { buildChromeProxyConfig } from '../lib/proxy-config.js';
import {
  getActiveCredentials,
  getLocalState,
  setActiveCredentials,
  setLocalFields,
} from '../lib/storage.js';

const authAttempts = new Map();

function pruneAuthAttempts() {
  const cutoff = Date.now() - 60_000;
  for (const [id, entry] of authAttempts.entries()) {
    if (entry.ts < cutoff) authAttempts.delete(id);
  }
}

async function updateBadge(activeProxy, warning = false) {
  try {
    if (!activeProxy) {
      await chrome.action.setBadgeText({ text: '' });
      await chrome.action.setTitle({ title: 'IPCrazy Web Scraper — Direct' });
      return;
    }
    await chrome.action.setBadgeText({ text: warning ? '!' : 'IP' });
    await chrome.action.setBadgeBackgroundColor({
      color: warning ? '#d97706' : '#059669',
    });
    if (chrome.action.setBadgeTextColor) {
      await chrome.action.setBadgeTextColor({ color: '#ffffff' });
    }
    await chrome.action.setTitle({
      title: `IPCrazy Web Scraper — Proxy: ${activeProxy.name || activeProxy.host}`,
    });
  } catch {
    // Ignore badge errors
  }
}

async function applyProxy(proxy) {
  const state = await getLocalState();
  const config = buildChromeProxyConfig(proxy, state.bypassList);
  const creds =
    proxy && (proxy.username || proxy.password)
      ? { username: proxy.username || '', password: proxy.password || '' }
      : null;
  await setActiveCredentials(creds);
  await chrome.proxy.settings.set({ value: config, scope: 'regular' });
  const safeActive = proxy
    ? {
        id: proxy.id,
        name: proxy.remark || `${proxy.host}:${proxy.port}`,
        protocol: proxy.protocol,
        host: proxy.host,
        port: proxy.port,
        hasAuth: Boolean(creds),
      }
    : null;
  await setLocalFields({ activeProxy: safeActive, lastExitCheck: null });
  await updateBadge(safeActive, false);
  return safeActive;
}

async function clearProxy() {
  await chrome.proxy.settings.clear({ scope: 'regular' });
  await setActiveCredentials(null);
  await setLocalFields({ activeProxy: null, lastExitCheck: null });
  await updateBadge(null);
}

async function rotateProxyIp() {
  const state = await getLocalState();
  const { activeProxy, proxyPool } = state;
  if (!activeProxy && proxyPool.length === 0) {
    return { rotated: false, reason: 'NO_PROXY' };
  }

  // Case 1: Active proxy has a dynamic sticky session token in username -> mutate session ID
  const currentEntry = activeProxy
    ? proxyPool.find((p) => p.id === activeProxy.id)
    : null;
  const activeCreds = await getActiveCredentials();
  const currentUsername = activeCreds?.username || currentEntry?.username || '';
  const mutated = rotateSessionUsername(currentUsername);

  if (activeProxy && mutated.rotated) {
    const nextCreds = {
      username: mutated.username,
      password: activeCreds?.password || currentEntry?.password || '',
    };
    await setActiveCredentials(nextCreds);
    if (currentEntry) {
      const updatedPool = proxyPool.map((p) =>
        p.id === currentEntry.id ? { ...p, username: mutated.username } : p
      );
      await setLocalFields({ proxyPool: updatedPool, lastExitCheck: null });
    }
    // Re-apply proxy settings to flush idle pooled sockets
    const config = buildChromeProxyConfig(activeProxy, state.bypassList);
    await chrome.proxy.settings.set({ value: config, scope: 'regular' });
    return { rotated: true, strategy: 'session_id', activeProxy };
  }

  // Case 2: Multiple proxies in pool -> advance round-robin
  if (proxyPool.length > 1) {
    const idx = activeProxy
      ? proxyPool.findIndex((p) => p.id === activeProxy.id)
      : -1;
    const nextProxy = proxyPool[(idx + 1) % proxyPool.length];
    const nextActive = await applyProxy(nextProxy);
    return { rotated: true, strategy: 'pool_round_robin', activeProxy: nextActive };
  }

  // Case 3: Single rotating gateway (e.g. gate.ipcrazy.com without sticky session) -> flush connections
  if (activeProxy) {
    const config = buildChromeProxyConfig(activeProxy, state.bypassList);
    await chrome.proxy.settings.set({ value: config, scope: 'regular' });
    return { rotated: true, strategy: 'connection_refresh', activeProxy };
  }

  return { rotated: false, reason: 'SINGLE_STATIC_PROXY' };
}

async function checkExitIp() {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('https://ipcrazy.com/api/v1/ip', {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    let ip = '';
    if (ct.includes('application/json')) {
      const j = await res.json();
      ip = j.ip || j.data?.ip || '';
    } else {
      ip = (await res.text()).trim();
    }
    const result = { ip, latencyMs: Date.now() - started, checkedAt: Date.now() };
    await setLocalFields({ lastExitCheck: result });
    return result;
  } finally {
    clearTimeout(timer);
  }
}

async function restoreProxyOnBoot() {
  const state = await getLocalState();
  if (!state.activeProxy) {
    await updateBadge(null);
    return;
  }
  const found = state.proxyPool.find((p) => p.id === state.activeProxy.id);
  if (found) {
    await applyProxy(found);
  } else {
    await clearProxy();
  }
}

async function ensureAgentInjected(tabId) {
  try {
    const ping = await chrome.tabs.sendMessage(tabId, { type: 'AGENT_PING' });
    if (ping?.ok) return true;
  } catch {
    // Not injected yet
  }
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['src/content/scraper-agent.js'],
  });
  return true;
}

function navigateTabAndWait(tabId, url, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      chrome.tabs.onUpdated.removeListener(onUpdated);
      resolve({ timedOut: true });
    }, timeoutMs);

    function onUpdated(updatedId, info) {
      if (updatedId === tabId && info.status === 'complete') {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(onUpdated);
        resolve({ timedOut: false });
      }
    }

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.update(tabId, { url }).catch((err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      reject(err);
    });
  });
}

// Open Chrome Side Panel when clicking the toolbar icon
chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});
  void restoreProxyOnBoot();
});

chrome.runtime.onStartup.addListener(() => {
  void restoreProxyOnBoot();
});

// Automatic proxy 407 authentication with anti-loop guard
chrome.webRequest.onAuthRequired.addListener(
  (details, callback) => {
    if (!details.isProxy) {
      callback({});
      return;
    }
    pruneAuthAttempts();
    const prev = authAttempts.get(details.requestId)?.count || 0;
    if (prev >= 2) {
      getLocalState().then((s) => updateBadge(s.activeProxy, true)).catch(() => {});
      callback({ cancel: true });
      return;
    }
    authAttempts.set(details.requestId, { count: prev + 1, ts: Date.now() });

    getActiveCredentials()
      .then((creds) => {
        if (creds && (creds.username || creds.password)) {
          callback({
            authCredentials: {
              username: creds.username || '',
              password: creds.password || '',
            },
          });
        } else {
          callback({});
        }
      })
      .catch(() => callback({}));
  },
  { urls: ['<all_urls>'] },
  ['asyncBlocking']
);

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return;

  (async () => {
    try {
      switch (msg.type) {
        case 'PROXY_APPLY': {
          const active = await applyProxy(msg.proxy);
          sendResponse({ ok: true, activeProxy: active });
          return;
        }
        case 'PROXY_CLEAR': {
          await clearProxy();
          sendResponse({ ok: true });
          return;
        }
        case 'PROXY_ROTATE': {
          const res = await rotateProxyIp();
          sendResponse({ ok: true, ...res });
          return;
        }
        case 'PROXY_CHECK_IP': {
          const res = await checkExitIp();
          sendResponse({ ok: true, ...res });
          return;
        }
        case 'TAB_ENSURE_AGENT': {
          await ensureAgentInjected(msg.tabId);
          sendResponse({ ok: true });
          return;
        }
        case 'TAB_NAVIGATE': {
          const res = await navigateTabAndWait(msg.tabId, msg.url);
          sendResponse({ ok: true, ...res });
          return;
        }
        default:
          return;
      }
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();

  return true;
});
