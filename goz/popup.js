/* popup.js — Affiche les résultats du scan dans la popup. */

"use strict";

const RISK_KEYS = ["risk_none", "risk_low", "risk_medium", "risk_high", "risk_critical"];
let lastScan = null;

function riskLabel(risk) {
  return t(RISK_KEYS[risk] || "risk_none");
}

function riskBadge(risk) {
  const s = document.createElement("span");
  s.className = "risk risk-" + risk;
  s.textContent = "●".repeat(Math.max(1, risk));
  s.title = t("risk_title", [riskLabel(risk)]);
  return s;
}

/* ---------- Sites de test externes (ce que GÖZ ne peut pas voir seul) ----------
   Ces sites ne font pas partie de GÖZ : ils s'ouvrent dans un nouvel onglet et
   reçoivent l'adresse IP de l'utilisateur, comme n'importe quel site visité. */
const GOZ_TEST_SITES = [
  { name: "BrowserLeaks", url: "https://browserleaks.com/", descKey: "link_browserleaks_desc" },
  { name: "BrowserLeaks — TLS/JA3", url: "https://browserleaks.com/tls", descKey: "link_tls_desc" },
  { name: "Cover Your Tracks (EFF)", url: "https://coveryourtracks.eff.org/", descKey: "link_ct_desc" },
  { name: "AmIUnique", url: "https://amiunique.org/", descKey: "link_amiunique_desc" },
  { name: "CreepJS", url: "https://abrahamjuliot.github.io/creepjs/", descKey: "link_creepjs_desc" },
  { name: "DNS Leak Test", url: "https://www.dnsleaktest.com/", descKey: "link_dns_desc" },
  { name: "Wireshark", url: "https://www.wireshark.org/", descKey: "link_wireshark_desc" }
];

function renderTestSites() {
  const box = document.getElementById("links-content");
  if (!box) return;
  box.innerHTML = "";
  for (const site of GOZ_TEST_SITES) {
    const row = document.createElement("div");
    row.className = "site-row";
    const a = document.createElement("a");
    a.href = site.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = site.name + " ↗";
    const d = document.createElement("span");
    d.className = "site-desc";
    d.textContent = t(site.descKey);
    row.append(a, d);
    box.appendChild(row);
  }
}

/* ---------- Textes fixes de la popup (selon la langue choisie) ---------- */
function applyStaticI18n() {
  document.documentElement.lang = GOZ_I18N.lang;
  document.getElementById("subtitle").textContent = t("popup_subtitle");
  document.getElementById("btn-refresh").textContent = t("popup_refresh");
  document.getElementById("btn-copy").textContent = t("popup_copy");
  document.getElementById("btn-csv").textContent = t("popup_csv");
  document.getElementById("btn-report").textContent = t("popup_report");
  document.getElementById("report-len-short").textContent = t("report_len_short");
  document.getElementById("report-len-medium").textContent = t("report_len_medium");
  document.getElementById("report-len-long").textContent = t("report_len_long");
  document.getElementById("report-fmt-report").textContent = t("report_fmt_report");
  document.getElementById("report-fmt-table").textContent = t("report_fmt_table");
  for (const [id, labelKey] of [["report-length", "report_len_label"], ["report-format", "report_fmt_label"]]) {
    const sel = document.getElementById(id);
    sel.title = t(labelKey);
    sel.setAttribute("aria-label", t(labelKey));
  }
  document.getElementById("btn-options").textContent = t("options_heading");
  document.getElementById("network-summary").textContent = t("popup_networkTitle");
  document.getElementById("network-content").textContent = t("net_loading");
  document.getElementById("btn-net-refresh").textContent = t("popup_netRefresh");
  document.getElementById("btn-net-reset").textContent = t("popup_netReset");
  document.getElementById("about-summary").textContent = t("popup_aboutSummary");
  document.getElementById("about-1").textContent = t("popup_about1");
  document.getElementById("about-2").textContent = t("popup_about2");
  document.getElementById("about-3").textContent = t("popup_about3");
  document.getElementById("about-credits").textContent = t("popup_credits");
  document.getElementById("lang-auto").textContent = t("lang_auto");
  document.getElementById("lang-select").setAttribute("aria-label", t("lang_label"));
  document.getElementById("links-summary").textContent = t("links_title");
  document.getElementById("links-intro").textContent = t("links_intro");
  document.getElementById("geo-enabled-text").textContent = t("net_geo_toggle");
  renderTestSites();
}

function render(data) {
  const main = document.getElementById("results");
  main.innerHTML = "";

  // Empreinte globale
  const fpDiv = document.createElement("div");
  fpDiv.className = "fingerprint-box";
  const fpTitle = document.createElement("strong");
  fpTitle.textContent = t("fp_title");
  const fpCode = document.createElement("code");
  fpCode.textContent = data.fingerprintHash;
  const fpHint = document.createElement("span");
  fpHint.className = "hint";
  fpHint.textContent = t("fp_hint");
  fpDiv.append(fpTitle, document.createElement("br"), fpCode, document.createElement("br"), fpHint);
  main.appendChild(fpDiv);

  // Estimation locale d'unicité (entropie)
  if (data.entropy) {
    const enDiv = document.createElement("div");
    enDiv.className = "entropy-box";
    const enTitle = document.createElement("strong");
    enTitle.textContent = t("entropy_title");
    const enVal = document.createElement("code");
    enVal.textContent = t("entropy_value", [String(data.entropy.bits), t(data.entropy.levelKey)]);
    const enHint = document.createElement("span");
    enHint.className = "hint";
    enHint.textContent = t("entropy_hint");
    enDiv.append(enTitle, document.createElement("br"), enVal, document.createElement("br"), enHint);
    main.appendChild(enDiv);
  }

  // Bloc « Est-ce que les sites le savent ? » — réponses directes, sans jargon
  if (data.qa && data.qa.length) {
    const qaDet = document.createElement("details");
    qaDet.open = true;
    qaDet.className = "qa-section";
    const qaSum = document.createElement("summary");
    qaSum.textContent = t("qa_title");
    qaDet.appendChild(qaSum);

    for (const q of data.qa) {
      const row = document.createElement("div");
      row.className = "qa-row qa-" + q.key;
      const badge = document.createElement("span");
      badge.className = "qa-badge qa-badge-" + q.key;
      badge.textContent = t(q.text);
      badge.title = t(q.text);
      const body = document.createElement("div");
      body.className = "qa-body";
      const question = document.createElement("strong");
      question.textContent = q.question;
      const answer = document.createElement("div");
      answer.className = "qa-answer";
      answer.textContent = q.answer;
      body.appendChild(question);
      body.appendChild(answer);
      row.appendChild(badge);
      row.appendChild(body);
      qaDet.appendChild(row);
    }
    main.appendChild(qaDet);
  }

  for (const section of data.results) {
    const det = document.createElement("details");
    det.open = true;
    const sum = document.createElement("summary");
    const maxRisk = Math.max(0, ...section.items.map(i => i.risk));
    sum.textContent = section.title;
    sum.appendChild(document.createTextNode(" "));
    sum.appendChild(riskBadge(maxRisk));
    det.appendChild(sum);

    const table = document.createElement("table");
    for (const item of section.items) {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.className = "label";
      td1.textContent = item.label;
      const td2 = document.createElement("td");
      td2.className = "value";
      td2.textContent = String(item.value);
      if (typeof item.value === "string" && item.value.length > 64) td2.classList.add("mono");
      const td3 = document.createElement("td");
      td3.className = "riskcell";
      td3.appendChild(riskBadge(item.risk));
      tr.append(td1, td2, td3);
      table.appendChild(tr);
    }
    det.appendChild(table);
    main.appendChild(det);
  }
}

function setStatus(text, ok) {
  const el = document.getElementById("status");
  el.textContent = text;
  el.classList.toggle("ok", !!ok);
}

async function analyze() {
  setStatus(t("popup_analyzing"), false);
  try {
    lastScan = await runFullScan();
    render(lastScan);
    const critCount = lastScan.results.flatMap(r => r.items).filter(i => i.risk >= 3).length;
    setStatus(t("popup_done", [String(critCount)]), true);
  } catch (e) {
    setStatus(t("popup_error", [e.message]), false);
  }
}

document.getElementById("btn-refresh").addEventListener("click", analyze);

/* Ouvre la page de réglages (langue, case ville par IP) */
document.getElementById("btn-options").addEventListener("click", () => {
  api.runtime.openOptionsPage();
});

document.getElementById("btn-copy").addEventListener("click", async () => {
  if (!lastScan) return;
  await navigator.clipboard.writeText(JSON.stringify(lastScan, null, 2));
  setStatus(t("popup_copied"), true);
});

document.getElementById("btn-csv").addEventListener("click", () => {
  if (!lastScan) return;
  const rows = [[t("csv_category"), t("csv_data"), t("csv_value"), t("csv_risk")]];
  for (const s of lastScan.results)
    for (const i of s.items)
      rows.push([s.title, i.label, String(i.value), riskLabel(i.risk)]);
  const csv = rows.map(r => r.map(c => '"' + c.replace(/"/g, '""') + '"').join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fingerprint.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ---------- Export « Rapport .txt » : un seul fichier, celui de la page actuelle ---------- */
async function exportSiteReports() {
  if (!lastScan) { setStatus(t("report_noScan"), false); return; }
  let resp;
  try {
    resp = await api.runtime.sendMessage({ type: "getSiteReports" });
  } catch (e) {
    setStatus(t("net_bgUnavailable", [e.message]), false);
    return;
  }
  if (!resp || !resp.ok) { setStatus(t("net_noData"), false); return; }
  const sites = resp.sites || [];
  if (!sites.length) { setStatus(t("report_noPage"), false); return; }
  const site = sites[0];

  // Choix de l'utilisateur au moment de l'export (non mémorisé : défaut à chaque ouverture)
  const length = document.getElementById("report-length").value || "medium";
  const format = document.getElementById("report-format").value || "report";
  const now = Date.now();
  const text = gozSiteReportText(site, resp, lastScan, t, now, { length, format });
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  // « rapport » ou « tableau » dans le nom, selon la langue, pour séparer les fichiers
  const kind = format === "table" ? t("report_file_table") : t("report_file_report");
  const fileName = gozSafeFileName(site.host) + "-" + gozSafeFileName(kind) + ".txt";
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  setStatus(t("report_exported", [fileName]), true);
}

document.getElementById("btn-report").addEventListener("click", exportSiteReports);

/* ---------- Panneau réseau : ce que le serveur voit ---------- */
async function loadNetwork() {
  const el = document.getElementById("network-content");
  el.textContent = t("net_querying");
  let resp;
  try {
    resp = await api.runtime.sendMessage({ type: "getNetworkSummary" });
  } catch (e) {
    el.textContent = t("net_bgUnavailable", [e.message]);
    return;
  }
  if (!resp || !resp.ok) { el.textContent = t("net_noData"); return; }
  document.getElementById("geo-enabled").checked = !!resp.geoEnabled;

  el.innerHTML = "";
  const add = (label, value, hint) => {
    const row = document.createElement("div");
    row.className = "net-row";
    const b = document.createElement("strong"); b.textContent = label;
    const v = document.createElement("span"); v.textContent = value;
    if (hint) v.title = hint;
    row.append(b, v);
    el.appendChild(row);
  };

  add(t("net_ip"), resp.publicIp ? resp.publicIp.ip : "?", t("net_ipHint"));
  const geo = resp.publicIp && resp.publicIp.geo;
  const cityValue = !resp.geoEnabled ? t("net_cityOff")
                  : (geo && geo.label) ? geo.label : t("net_cityUnknown");
  add(t("net_city"), cityValue, t("net_cityHint"));
  add(t("net_page"), resp.pageHost || t("net_pageUnknown"));
  add(t("net_requests"), String(resp.totalRequests));
  add(t("net_cookies"), String(resp.cookieCount));

  if (resp.sentHeaders) {
    const keys = Object.keys(resp.sentHeaders);
    const interesting = ["User-Agent", "Accept", "Accept-Language", "Accept-Encoding",
                         "DNT", "Sec-Fetch-Mode", "Sec-Fetch-Site", "X-Goz-Probe",
                         "Sec-CH-UA", "Sec-CH-UA-Mobile", "Sec-CH-UA-Platform"];
    for (const k of keys) {
      if (interesting.includes(k) || /cookie/i.test(k)) {
        add(t("net_headerRow", [k]), String(resp.sentHeaders[k]));
      }
    }
  } else {
    add(t("net_headerRow", ["—"]), t("net_headersMissing"));
  }

  const trTitle = document.createElement("div");
  trTitle.className = "net-row";
  const trStrong = document.createElement("strong");
  trStrong.textContent = t("net_thirdParty");
  trTitle.appendChild(trStrong);
  el.appendChild(trTitle);
  if (!resp.trackers.length) {
    const none = document.createElement("div");
    none.className = "net-row net-ok";
    none.textContent = t("net_noneThird");
    el.appendChild(none);
  } else {
    for (const [host, count] of resp.trackers) {
      const row = document.createElement("div");
      row.className = "net-row net-tracker";
      const h = document.createElement("span"); h.textContent = host;
      const c = document.createElement("span"); c.textContent = "×" + count;
      row.append(h, c);
      el.appendChild(row);
    }
  }
}

/* Case « Rechercher ma ville approximative » : désactivée par défaut.
   L'accord « locationInfo » est demandé (permissions.request) ; sans accord,
   ipwho.is n'est pas contacté et la case reste décochée. */
document.getElementById("geo-enabled").addEventListener("change", async (ev) => {
  const box = ev.target;
  const enabled = box.checked;
  if (enabled && !(await gozRequestGeoConsent())) {
    box.checked = false;
    setStatus(t("geo_consent_denied"), false);
    await loadNetwork();
    return;
  }
  try {
    await api.runtime.sendMessage({ type: "setGeoEnabled", enabled });
  } catch (e) { /* loadNetwork affiche l'état réel du panneau */ }
  await loadNetwork();
});

document.getElementById("btn-net-refresh").addEventListener("click", loadNetwork);
document.getElementById("btn-net-reset").addEventListener("click", async () => {
  await api.runtime.sendMessage({ type: "resetNetwork" });
  loadNetwork();
});

/* ---------- Choix de la langue : auto (navigateur), English, Français, Türkçe ---------- */
document.getElementById("lang-select").addEventListener("change", async (ev) => {
  const pref = ev.target.value;
  await gozSaveLanguage(pref);
  await gozSetLanguage(pref);
  applyStaticI18n();
  await analyze();
  await loadNetwork();
});

(async () => {
  const pref = await gozLoadLanguagePref();
  await gozSetLanguage(pref);
  document.getElementById("lang-select").value = GOZ_I18N.pref;
  applyStaticI18n();
  await analyze();
  await loadNetwork();
})();
