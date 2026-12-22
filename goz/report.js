/* report.js — Génère le rapport texte (.txt) d'un site visité.
   Langue : fonction t() de la popup (langue de l'interface = langue du navigateur par défaut).
   Longueur : "short" | "medium" | "long". Présentation : "report" (rédigé) | "table" (tableau). */

"use strict";

function gozPad2(n) { return String(n).padStart(2, "0"); }

/* Date lisible : JJ/MM/AAAA HH:MM:SS ( heure locale ). */
function gozFormatDate(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  return gozPad2(d.getDate()) + "/" + gozPad2(d.getMonth() + 1) + "/" + d.getFullYear() +
    " " + gozPad2(d.getHours()) + ":" + gozPad2(d.getMinutes()) + ":" + gozPad2(d.getSeconds());
}

/* Nom de fichier sûr à partir d'un nom d'hôte ou d'un libellé : example.com */
function gozSafeFileName(host) {
  const s = String(host || "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^[._-]+/, "")
    .slice(0, 80);
  return s || "site";
}

const GOZ_REPORT_HEADERS = ["User-Agent", "Accept", "Accept-Language", "Accept-Encoding",
  "DNT", "Sec-Fetch-Mode", "Sec-Fetch-Site", "X-Goz-Probe",
  "Sec-CH-UA", "Sec-CH-UA-Mobile", "Sec-CH-UA-Platform"];

/* Prépare les données localisées du rapport pour un site visité.
   site  : { host, firstSeen, lastSeen, requests, cookies, thirdParty: [[host, count], …] }
   info  : { publicIp: { ip, geo }, geoEnabled, sentHeaders }
   scan  : résultat de runFullScan() ( fingerprintHash, entropy, qa, results ) */
function gozReportData(site, info, scan, t, now) {
  const geo = info.publicIp && info.publicIp.geo;
  const city = !info.geoEnabled ? t("net_cityOff")
    : (geo && geo.label) ? geo.label : t("net_cityUnknown");
  const third = (Array.isArray(site.thirdParty) ? site.thirdParty : [])
    .map(p => [String(p[0]), Number(p[1])]);
  const thirdText = third.length ? third.map(p => p[0] + " ×" + p[1]).join(", ") : t("report_none");

  const headersOk = !!(info.sentHeaders && typeof info.sentHeaders === "object");
  const headers = [];
  if (headersOk) {
    for (const k of Object.keys(info.sentHeaders)) {
      if (GOZ_REPORT_HEADERS.includes(k) || /cookie/i.test(k)) {
        headers.push([k, String(info.sentHeaders[k])]);
      }
    }
  }

  const entropy = scan && scan.entropy
    ? t("entropy_value", [String(scan.entropy.bits), t(scan.entropy.levelKey)]) : "—";
  const qa = (scan && Array.isArray(scan.qa) ? scan.qa : []).map(q => ({
    question: String(q.question || ""),
    answer: String(q.answer || ""),
    verdict: q.text ? t(q.text) : ""
  }));
  const fpSections = [];
  if (scan && Array.isArray(scan.results)) {
    for (const sec of scan.results) {
      const items = (sec.items || [])
        .filter(it => it.risk >= 2)
        .map(it => ({ label: String(it.label), value: String(it.value), risk: it.risk }));
      if (items.length) fpSections.push({ title: String(sec.title), items });
    }
  }

  return {
    date: gozFormatDate(now || Date.now()),
    host: site.host || "?",
    firstVisit: gozFormatDate(site.firstSeen),
    lastVisit: gozFormatDate(site.lastSeen),
    ip: (info.publicIp && info.publicIp.ip) || "?",
    city,
    requests: Number(site.requests || 0),
    cookies: Number(site.cookies || 0),
    third, thirdText,
    headersOk, headers,
    hash: (scan && scan.fingerprintHash) || "—",
    entropy, qa, fpSections
  };
}

/* Présentation « rapport rédigé » : des phrases, puis des listes pour la version longue. */
function gozReportProse(d, t, length) {
  const L = [];
  const title = t("report_title");
  L.push(title, "=".repeat(Math.max(title.length, 1)), "");
  L.push(t("report_p_intro", [d.host, d.date]));
  if (length !== "short") L.push(t("report_p_visit", [d.firstVisit, d.lastVisit]));
  L.push(t("report_p_ip", [d.ip, d.city]));
  L.push(t("report_p_count", [String(d.requests), String(d.cookies)]));
  if (length === "short") {
    L.push(t("report_p_thirdCount", [String(d.third.length)]));
  } else {
    L.push(t("report_p_third", [d.thirdText]));
  }
  if (length !== "short") {
    if (!d.headersOk) {
      L.push(t("report_p_headersNA"));
    } else {
      const hs = d.headers.length ? d.headers.map(h => h[0] + ": " + h[1]).join(" ; ") : "—";
      L.push(t("report_p_headers", [hs]));
    }
  }
  L.push(t("report_p_fp", [d.hash]));
  L.push(t("report_p_entropy", [d.entropy]));

  if (length === "long") {
    if (d.qa.length) {
      L.push("");
      const sec = t("report_sectionQA");
      L.push(sec, "-".repeat(Math.max(sec.length, 1)));
      for (const q of d.qa) L.push(t("report_qa_bullet", [q.question, q.answer, q.verdict]));
    }
    if (d.fpSections.length) {
      L.push("");
      const sec = t("report_sectionFPData");
      L.push(sec, "-".repeat(Math.max(sec.length, 1)));
      for (const s of d.fpSections) {
        L.push("[" + s.title + "]");
        for (const it of s.items) L.push(t("report_bullet", [it.label, it.value, String(it.risk)]));
      }
    }
  }
  L.push("");
  return L.join("\n");
}

/* Présentation « tableau » : colonnes « Donnée | Valeur » alignées. */
function gozReportTable(d, t, length) {
  const rows = [];
  const kv = (label, value) => rows.push({ label: String(label), value: String(value) });
  const sec = (text) => rows.push({ section: String(text) });

  kv(t("report_date"), d.date);
  kv(t("report_host"), d.host);
  if (length !== "short") {
    kv(t("report_firstVisit"), d.firstVisit);
    kv(t("report_lastVisit"), d.lastVisit);
  }
  kv(t("net_ip"), d.ip);
  kv(t("net_city"), d.city);
  kv(t("report_requests"), String(d.requests));
  kv(t("net_cookies"), String(d.cookies));

  if (length === "short") {
    kv(t("net_thirdParty"), d.third.length ? d.third.length + " (" + d.thirdText + ")" : "0");
  } else {
    sec(t("net_thirdParty"));
    if (!d.third.length) kv("—", t("net_noneThird"));
    else for (const p of d.third) kv(p[0], "×" + p[1]);
    sec(t("report_headers"));
    if (!d.headersOk) kv("—", t("net_headersMissing"));
    else if (!d.headers.length) kv("—", "—");
    else for (const h of d.headers) kv(t("net_headerRow", [h[0]]), h[1]);
  }

  sec(t("report_sectionFingerprint"));
  kv(t("fp_title"), d.hash);
  kv(t("entropy_title"), d.entropy);

  if (length === "long") {
    if (d.qa.length) {
      sec(t("report_sectionQA"));
      for (const q of d.qa) kv(q.question, q.answer + (q.verdict ? " (" + q.verdict + ")" : ""));
    }
    if (d.fpSections.length) {
      sec(t("report_sectionFPData"));
      for (const s of d.fpSections) {
        sec(s.title);
        for (const it of s.items) {
          kv(it.label, it.value + "  —  " + t("report_risk") + " " + it.risk + "/3");
        }
      }
    }
  }

  let w = Math.max(t("csv_data").length, 8);
  for (const r of rows) if (!r.section) w = Math.max(w, r.label.length);
  const title = t("report_title") + " — " + d.host;
  const out = [title, "=".repeat(title.length), "",
    t("csv_data").padEnd(w) + " | " + t("csv_value"),
    "-".repeat(w) + "-+-" + "-".repeat(12)];
  let seenAny = false;
  for (const r of rows) {
    if (r.section) {
      if (seenAny) out.push("");
      out.push(r.section);
    } else {
      out.push(r.label.padEnd(w) + " | " + r.value);
    }
    seenAny = true;
  }
  out.push("");
  return out.join("\n");
}

/* Texte du rapport pour un site visité.
   opts : { length: "short"|"medium"|"long", format: "report"|"table" } (défaut : medium + report) */
function gozSiteReportText(site, info, scan, t, now, opts) {
  const o = opts || {};
  const length = (o.length === "short" || o.length === "long") ? o.length : "medium";
  const format = (o.format === "table") ? "table" : "report";
  const d = gozReportData(site, info, scan, t, now);
  return format === "table" ? gozReportTable(d, t, length) : gozReportProse(d, t, length);
}
