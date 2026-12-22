/* report.js — Génère le rapport texte (.txt) d'un site visité. */

"use strict";

function gozPad2(n) { return String(n).padStart(2, "0"); }

/* Date lisible : JJ/MM/AAAA HH:MM:SS ( heure locale ). */
function gozFormatDate(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  return gozPad2(d.getDate()) + "/" + gozPad2(d.getMonth() + 1) + "/" + d.getFullYear() +
    " " + gozPad2(d.getHours()) + ":" + gozPad2(d.getMinutes()) + ":" + gozPad2(d.getSeconds());
}

/* Nom de fichier sûr à partir du nom d'hôte : goz-example.com.txt */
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

/* Texte du rapport pour un site visité.
   site  : { host, firstSeen, lastSeen, requests, cookies, thirdParty: [[host, count], …] }
   info  : { publicIp: { ip, geo }, geoEnabled, sentHeaders }
   scan  : résultat de runFullScan() ( fingerprintHash, entropy )
   t     : fonction de traduction ; now : horodatage du rapport */
function gozSiteReportText(site, info, scan, t, now) {
  const L = [];
  const title = t("report_title");
  L.push(title, "=".repeat(Math.max(title.length, 1)), "");
  L.push(t("report_date") + " : " + gozFormatDate(now || Date.now()));
  L.push(t("report_host") + " : " + (site.host || "?"));
  L.push(t("report_firstVisit") + " : " + gozFormatDate(site.firstSeen));
  L.push(t("report_lastVisit") + " : " + gozFormatDate(site.lastSeen));
  L.push("");

  const secNet = t("report_sectionNetwork");
  L.push(secNet, "-".repeat(Math.max(secNet.length, 1)));
  L.push(t("net_ip") + " : " + ((info.publicIp && info.publicIp.ip) || "?"));
  const geo = info.publicIp && info.publicIp.geo;
  const city = !info.geoEnabled ? t("net_cityOff")
    : (geo && geo.label) ? geo.label : t("net_cityUnknown");
  L.push(t("net_city") + " : " + city);
  L.push(t("report_requests") + " : " + Number(site.requests || 0));
  L.push(t("net_cookies") + " : " + Number(site.cookies || 0));
  L.push("");

  L.push(t("report_headers") + " :");
  const sent = info.sentHeaders;
  if (sent && typeof sent === "object") {
    let any = false;
    for (const k of Object.keys(sent)) {
      if (GOZ_REPORT_HEADERS.includes(k) || /cookie/i.test(k)) {
        L.push("  " + t("net_headerRow", [k]) + ": " + String(sent[k]));
        any = true;
      }
    }
    if (!any) L.push("  —");
  } else {
    L.push("  " + t("net_headersMissing"));
  }
  L.push("");

  L.push(t("net_thirdParty") + " :");
  const third = Array.isArray(site.thirdParty) ? site.thirdParty : [];
  if (!third.length) {
    L.push("  " + t("net_noneThird"));
  } else {
    for (const pair of third) L.push("  " + pair[0] + " ×" + pair[1]);
  }
  L.push("");

  const secFp = t("report_sectionFingerprint");
  L.push(secFp, "-".repeat(Math.max(secFp.length, 1)));
  L.push(t("fp_title") + " : " + ((scan && scan.fingerprintHash) || "—"));
  if (scan && scan.entropy) {
    const en = t("entropy_value", [String(scan.entropy.bits), t(scan.entropy.levelKey)]);
    L.push(t("entropy_title") + " : " + en);
  }
  L.push("");
  return L.join("\n");
}
