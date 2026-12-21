/* GÖZ — background.js
   Inspecte les requêtes réseau du navigateur (via webRequest) pour révéler
   ce que les sites apprennent de vous SANS JavaScript : IP publique,
   en-têtes HTTP envoyés, cookies, trackers tiers. 100% local. */

"use strict";

const state = {
  publicIp: null,          // { ip, geo } — obtenu via un seul service de confiance
  requests: [],            // dernières requêtes réseau observées
  byDomain: {},            // agrégation par domaine visité
  trackersSeen: {},        // domaines tierces appelés depuis une page
  startedAt: Date.now(),
  monitoring: true
};

const MAX_REQUESTS = 400;

/* ---------- IP publique + en-têtes vus par le serveur ---------- */
async function fetchPublicInfo() {
  try {
    const r = await fetch("https://api.ipify.org?format=json");
    const j = await r.json();
    state.publicIp = { ip: j.ip, geo: null };
  } catch (e) {
    state.publicIp = { ip: "indisponible", geo: null };
  }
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
  browser.tabs.get(tabId).then(t => cb(t.url || null)).catch(() => cb(null));
}

browser.webRequest.onSendHeaders.addListener(
  (details) => {
    if (!state.monitoring) return;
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
      if (reqHost === pageHost) return;

      const agg = state.byDomain[pageHost] || (state.byDomain[pageHost] = {});
      agg[reqHost] = (agg[reqHost] || 0) + 1;
      state.trackersSeen[reqHost] = (state.trackersSeen[reqHost] || 0) + 1;
    });
  },
  { urls: ["<all_urls>"] },
  ["requestHeaders"]
);

browser.tabs.onRemoved.addListener((tabId) => {
  delete state.byDomain["tab:" + tabId];
});

/* ---------- API pour la popup / page complète ---------- */
browser.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    switch (msg && msg.type) {
      case "getNetworkSummary": {
        // Récupère l'onglet actif pour cibler son domaine
        let pageUrl = null;
        try {
          const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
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
      case "toggleMonitoring": {
        state.monitoring = !state.monitoring;
        sendResponse({ ok: true, monitoring: state.monitoring });
        break;
      }
      case "resetNetwork": {
        state.requests = [];
        state.byDomain = {};
        state.trackersSeen = {};
        sendResponse({ ok: true });
        break;
      }
      default:
        sendResponse({ ok: false, error: "message inconnu" });
    }
  })();
  return true; // réponse asynchrone
});

fetchPublicInfo();
