/**
 * Storage wrapper for IPCrazy Web Scraper.
 * Keeps proxy pool, active proxy, rotation policy, saved recipes, and latest results
 * cleanly in chrome.storage.local, with active proxy credentials in session storage.
 */

const DEFAULT_LOCAL = {
  language: 'auto',
  activeProxy: null,
  proxyPool: [],
  rotation: {
    enabled: false,
    everyPages: 3,
    mode: 'auto', // 'auto' (rotate session token if dynamic, else next in pool)
  },
  bypassList: ['localhost', '127.0.0.1', '::1', '<local>'],
  savedRecipes: [],
  lastExitCheck: null,
  complianceAccepted: false,
};

export async function getLocalState() {
  const raw = await chrome.storage.local.get(Object.keys(DEFAULT_LOCAL));
  return {
    language: raw.language || 'auto',
    activeProxy: raw.activeProxy || null,
    proxyPool: Array.isArray(raw.proxyPool) ? raw.proxyPool : [],
    rotation: { ...DEFAULT_LOCAL.rotation, ...(raw.rotation || {}) },
    bypassList: Array.isArray(raw.bypassList) && raw.bypassList.length
      ? raw.bypassList
      : [...DEFAULT_LOCAL.bypassList],
    savedRecipes: Array.isArray(raw.savedRecipes) ? raw.savedRecipes : [],
    lastExitCheck: raw.lastExitCheck || null,
    complianceAccepted: Boolean(raw.complianceAccepted),
  };
}

export async function setLocalFields(patch) {
  await chrome.storage.local.set(patch);
}

export async function getActiveCredentials() {
  try {
    const res = await chrome.storage.session.get(['activeCredentials']);
    return res.activeCredentials || null;
  } catch {
    return null;
  }
}

export async function setActiveCredentials(creds) {
  try {
    if (!creds || (!creds.username && !creds.password)) {
      await chrome.storage.session.remove(['activeCredentials']);
    } else {
      await chrome.storage.session.set({
        activeCredentials: {
          username: String(creds.username || ''),
          password: String(creds.password || ''),
        },
      });
    }
  } catch {
    // Ignore session storage errors in restricted contexts
  }
}
