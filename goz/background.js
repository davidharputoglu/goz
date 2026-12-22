/* GÖZ — background.js
   Inspecte les requêtes réseau du navigateur (via webRequest) pour révéler
   ce que les sites apprennent de vous SANS JavaScript : IP publique, ville
   approximative, en-têtes HTTP envoyés, cookies, trackers tiers. L'analyse
   reste locale ; le panneau réseau contacte quelques services publics
   (voir fetchPublicInfo et fetchSentHeaders).

   Compatible Firefox (page d'arrière-plan MV2 non persistante) et
   Chrome / Edge / Brave / Opera (service worker MV3). L'état est gardé en
   mémoire et copié dans storage.session quand l'API existe, car un service
   worker MV3 peut s'arrêter quand il est inactif. */

"use strict";

const api = (typeof browser !== "undefined") ? browser : chrome;
const STATE_KEY = "goz.networkState";
const GEO_KEY = "gozGeoEnabled";   // préférence : ville approximative par IP (désactivée par défaut)
const MAX_REQUESTS = 400;

function defaultState() {
  return {
    publicIp: null,          // { ip, geo }
    geoEnabled: false,       // ville par IP via ipwho.is : seulement si l'utilisateur coche la case
    requests: [],            // dernières requêtes réseau observées
    byDomain: {},            // agrégation par domaine visité
    sites: {},               // stats par site visité : { host, firstSeen, lastSeen, requests, cookies, thirdParty }
    trackersSeen: {},        // domaines tiers appelés depuis une page
    monitoring: true
  };
}

let state = defaultState();
let loaded = null;
let saveTimer = null;

function sessionArea() {
  return (api.storage && api.storage.session) ? api.storage.session : null;
}

async function loadGeoPref() {
  try {
    const res = await api.storage.local.get(GEO_KEY);
    return !!(res && res[GEO_KEY]);
  } catch (e) { return false; }
}

async function loadState() {
  const area = sessionArea();
  if (area) {
    try {
      const res = await area.get(STATE_KEY);
      if (res && res[STATE_KEY]) state = Object.assign(defaultState(), res[STATE_KEY]);
    } catch (e) { /* état en mémoire seulement */ }
  }
  // Préférence « ville par IP » : stockée dans storage.local, désactivée par défaut
  state.geoEnabled = await loadGeoPref();
  await syncGeoConsent();
  if (!state.geoEnabled && state.publicIp) state.publicIp.geo = null; // oublie une ville mémorisée
}

function ready() {
  if (!loaded) loaded = loadState();
  return loaded;
}

function saveState(now) {
  const area = sessionArea();
  if (!area) return;
  if (now) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    try {
      const p = area.set({ [STATE_KEY]: state });
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* ignore */ }
    return;
  }
  if (saveTimer) return;
  saveTimer = setTimeout(() => { saveTimer = null; saveState(true); }, 400);
}

/* ---------- IP publique + ville approximative + en-têtes vus par le serveur ---------- */

/* Consentement « locationInfo » : la ville par IP envoie l'IP à ipwho.is.
   Déclaré dans le manifeste (data_collection_permissions.optional) et demandé
   par permissions.request() depuis la popup ou la page d'options. Sans accord,
   ipwho.is n'est jamais contacté. Sur Chromium, pas de consentement intégré. */
async function hasGeoConsent() {
  try {
    if (!api.permissions || !api.permissions.getAll) return true;
    const all = await api.permissions.getAll();
    if (!all || !Array.isArray(all.data_collection)) return true; // Chromium : pas de consentement intégré
    return all.data_collection.includes("locationInfo");
  } catch (e) { return false; }
}

/* Si l'accord a été retiré (about:addons), oublie la case et la ville mémorisée. */
async function syncGeoConsent() {
  if (state.geoEnabled && !(await hasGeoConsent())) {
    state.geoEnabled = false;
    try { await api.storage.local.set({ [GEO_KEY]: false }); } catch (e) { /* ignore */ }
    if (state.publicIp) state.publicIp.geo = null;
    saveState(true);
  }
  return state.geoEnabled;
}

/* Services externes contactés (voir popup « À propos & limites ») :
   - api.ipify.org : IP publique seule (toujours) ;
   - ipwho.is : IP publique + ville approximative, UNIQUEMENT si l'utilisateur a coché
     la case « Rechercher ma ville approximative » ET accepté le partage de la localisation ;
   - httpbin.org/header : en-têtes réellement envoyés (fetchSentHeaders). */
async function fetchPublicInfo() {
  let ip = null;
  let geo = null;
  if (state.geoEnabled && (await hasGeoConsent())) {
    try {
      const r = await fetch("https://ipwho.is/");
      const j = await r.json();
      if (j && j.success !== false && j.ip) {
        ip = String(j.ip);
        const parts = [j.city, j.region, j.country].filter(p => typeof p === "string" && p.trim());
        if (parts.length) {
          geo = {
            city: j.city || null,
            region: j.region || null,
            country: j.country || null,
            label: parts.join(", "),
            source: "ipwho.is"
          };
        }
      }
    } catch (e) { /* essai suivant */ }
  }
  if (!ip) {
    try {
      const r = await fetch("https://api.ipify.org?format=json");
      const j = await r.json();
      if (j && j.ip) ip = String(j.ip);
    } catch (e) { /* indisponible */ }
  }
  state.publicIp = { ip: ip || "indisponible", geo };
  saveState(true);
}

/* Envoie une requête vers un miroir d'en-têtes qui renvoie ce que
   le serveur a reçu (User-Agent, Accept-Language, cookies, etc.). */
async function fetchSentHeaders() {
  try {
    const r = await fetch("https://httpbin.org/header", {
      headers: { "X-Goz-Probe": "1" }
    });
    return await r.json();
  } catch (e) {
    return null;
  }
}

/* ---------- Observateur réseau ---------- */
function getTabUrl(tabId, cb) {
  if (tabId === -1 || tabId == null) return cb(null);
  api.tabs.get(tabId)
    .then(t => cb(t && t.url ? t.url : null))
    .catch(() => cb(null));
}

function handleRequest(details) {
  const headers = {};
  for (const h of details.requestHeaders || []) headers[h.name] = h.value;
  const entry = {
    url: details.url,
    method: details.method,
    type: details.type,
    time: Date.now(),
    tabId: details.tabId,
    referrer: headers["Referer"] || headers["referer"] || null,
    cookie: !!headers["Cookie"],
    dnt: headers["DNT"] || null,
    ua: headers["User-Agent"] || null
  };
  state.requests.push(entry);
  if (state.requests.length > MAX_REQUESTS) state.requests.shift();

  getTabUrl(details.tabId, (pageUrl) => {
    if (!pageUrl) return;
    let pageHost;
    try { pageHost = new URL(pageUrl).hostname; } catch (e) { return; }
    let reqHost;
    try { reqHost = new URL(details.url).hostname; } catch (e) { return; }
    // Statistiques par site visité (servent à l'export « Rapport .txt »)
    const site = state.sites[pageHost] || (state.sites[pageHost] = {
      host: pageHost, firstSeen: entry.time, lastSeen: entry.time,
      requests: 0, cookies: 0, thirdParty: {}
    });
    site.lastSeen = entry.time;
    site.requests += 1;
    if (entry.cookie) site.cookies += 1;
    if (reqHost === pageHost) { saveState(); return; }

    site.thirdParty[reqHost] = (site.thirdParty[reqHost] || 0) + 1;
    const agg = state.byDomain[pageHost] || (state.byDomain[pageHost] = {});
    agg[reqHost] = (agg[reqHost] || 0) + 1;
    state.trackersSeen[reqHost] = (state.trackersSeen[reqHost] || 0) + 1;
    saveState();
  });
}

api.webRequest.onSendHeaders.addListener(
  (details) => {
    ready().then(() => {
      if (state.monitoring) handleRequest(details);
    });
  },
  { urls: ["<all_urls>"] },
  ["requestHeaders"]
);

api.tabs.onRemoved.addListener((tabId) => {
  delete state.byDomain["tab:" + tabId];
  saveState();
});

/* ---------- API pour la popup / page complète ---------- */
api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    await ready();
    switch (msg && msg.type) {
      case "getNetworkSummary": {
        await syncGeoConsent();
        // Récupère l'onglet actif pour cibler son domaine
        let pageUrl = null;
        try {
          const [tab] = await api.tabs.query({ active: true, currentWindow: true });
          pageUrl = tab ? tab.url : null;
        } catch (e) { /* ignore */ }
        let pageHost = null;
        try { pageHost = new URL(pageUrl).hostname; } catch (e) {}
        const trackers = Object.entries(state.byDomain[pageHost] || {})
          .sort((a, b) => b[1] - a[1]);
        const sent = await fetchSentHeaders();
        sendResponse({
          ok: true,
          publicIp: state.publicIp,
          geoEnabled: state.geoEnabled,
          pageHost,
          trackers,
          totalRequests: state.requests.length,
          cookieCount: state.requests.filter(r => r.cookie).length,
          sentHeaders: sent ? sent.headers : null,
          monitoring: state.monitoring
        });
        break;
      }
      case "getAllTrackers": {
        const list = Object.entries(state.trackersSeen)
          .sort((a, b) => b[1] - a[1])
          .map(([host, count]) => ({ host, count }));
        sendResponse({ ok: true, trackers: list, publicIp: state.publicIp });
        break;
      }
      case "getSiteReports": {
        await syncGeoConsent();
        // Rapport .txt de la page actuelle uniquement : infos réseau communes + stats de son site
        let pageUrl = null;
        try {
          const [tab] = await api.tabs.query({ active: true, currentWindow: true });
          pageUrl = tab ? tab.url : null;
        } catch (e) { /* ignore */ }
        let pageHost = null;
        try { pageHost = new URL(pageUrl).hostname; } catch (e) {}
        const sent = await fetchSentHeaders();
        const allSites = state.sites || {};
        const site = (pageHost && Object.prototype.hasOwnProperty.call(allSites, pageHost)) ? allSites[pageHost] : null;
        const sites = site ? [{
          host: site.host,
          firstSeen: site.firstSeen,
          lastSeen: site.lastSeen,
          requests: site.requests,
          cookies: site.cookies,
          thirdParty: Object.entries(site.thirdParty || {}).sort((a, b) => b[1] - a[1])
        }] : [];
        sendResponse({
          ok: true,
          publicIp: state.publicIp,
          geoEnabled: state.geoEnabled,
          sentHeaders: sent ? sent.headers : null,
          pageHost,
          sites
        });
        break;
      }
      case "setGeoEnabled": {
        // La ville par IP n'est activée que si l'accord « locationInfo » est donné
        const want = !!msg.enabled;
        const allowed = want && (await hasGeoConsent());
        state.geoEnabled = allowed;
        try { await api.storage.local.set({ [GEO_KEY]: allowed }); } catch (e) { /* ignore */ }
        if (allowed) {
          // L'utilisateur a accepté le partage de localisation : interroge ipwho.is maintenant
          await fetchPublicInfo();
        } else if (state.publicIp) {
          state.publicIp.geo = null;   // oublie la ville mémorisée
          saveState(true);
        }
        sendResponse({ ok: true, geoEnabled: state.geoEnabled });
        break;
      }
      case "toggleMonitoring": {
        state.monitoring = !state.monitoring;
        saveState(true);
        sendResponse({ ok: true, monitoring: state.monitoring });
        break;
      }
      case "resetNetwork": {
        state.requests = [];
        state.byDomain = {};
        state.sites = {};
        state.trackersSeen = {};
        saveState(true);
        sendResponse({ ok: true });
        break;
      }
      default:
        sendResponse({ ok: false, error: "message inconnu" });
    }
  })();
  return true; // réponse asynchrone
});

ready().then(() => {
  if (!state.publicIp) fetchPublicInfo();
});
