/* popup.js — Affiche les résultats du scan dans la popup. */

"use strict";

const RISK_LABELS = ["", "faible", "moyen", "élevé", "critique"];
let lastScan = null;

function riskBadge(risk) {
  const s = document.createElement("span");
  s.className = "risk risk-" + risk;
  s.textContent = "●".repeat(Math.max(1, risk)) || "○";
  s.title = "Capacité d'identification : " + (RISK_LABELS[risk] || "nulle");
  return s;
}

function render(data) {
  const main = document.getElementById("results");
  main.innerHTML = "";

  // Empreinte globale
  const fpDiv = document.createElement("div");
  fpDiv.className = "fingerprint-box";
  fpDiv.innerHTML =
    "<strong>Empreinte globale (SHA-256)</strong><br>" +
    "<code>" + data.fingerprintHash + "</code><br>" +
    "<span class='hint'>Deux sites qui obtiennent ce même hash peuvent vous identifier " +
    "sans cookie. Changez vos préférences / extensions pour la modifier.</span>";
  main.appendChild(fpDiv);

  // Bloc « Est-ce que les sites le savent ? » — réponses directes, sans jargon
  if (data.qa && data.qa.length) {
    const qaDet = document.createElement("details");
    qaDet.open = true;
    qaDet.className = "qa-section";
    const qaSum = document.createElement("summary");
    qaSum.textContent = "❓ Est-ce que les sites le savent ? (réponses rapides)";
    qaDet.appendChild(qaSum);

    const verdictLabels = { known: "OUI", partial: "PARTIEL", no: "NON" };
    for (const q of data.qa) {
      const row = document.createElement("div");
      row.className = "qa-row qa-" + q.key;
      const badge = document.createElement("span");
      badge.className = "qa-badge qa-badge-" + q.key;
      badge.textContent = verdictLabels[q.key] || "?";
      badge.title = q.text;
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
  setStatus("Analyse en cours…", false);
  try {
    lastScan = await runFullScan();
    render(lastScan);
    const critCount = lastScan.results.flatMap(r => r.items).filter(i => i.risk >= 3).length;
    setStatus(`Analyse terminée — ${critCount} donnée(s) très discriminante(s) détectée(s).`, true);
  } catch (e) {
    setStatus("Erreur : " + e.message, false);
  }
}

document.getElementById("btn-refresh").addEventListener("click", analyze);

document.getElementById("btn-copy").addEventListener("click", async () => {
  if (!lastScan) return;
  await navigator.clipboard.writeText(JSON.stringify(lastScan, null, 2));
  setStatus("JSON copié dans le presse-papiers ✔", true);
});

document.getElementById("btn-csv").addEventListener("click", () => {
  if (!lastScan) return;
  const rows = [["Catégorie", "Donnée", "Valeur", "Risque"]];
  for (const s of lastScan.results)
    for (const i of s.items)
      rows.push([s.title, i.label, String(i.value), RISK_LABELS[i.risk]]);
  const csv = rows.map(r => r.map(c => '"' + c.replace(/"/g, '""') + '"').join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fingerprint.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ---------- Panneau réseau : ce que le serveur voit ---------- */
async function loadNetwork() {
  const el = document.getElementById("network-content");
  el.textContent = "Interrogation du background…";
  let resp;
  try {
    resp = await browser.runtime.sendMessage({ type: "getNetworkSummary" });
  } catch (e) {
    el.textContent = "Background indisponible : " + e.message;
    return;
  }
  if (!resp || !resp.ok) { el.textContent = "Pas de données réseau."; return; }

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

  add("IP publique", resp.publicIp ? resp.publicIp.ip : "?",
      "TOUT site contacté voit cette adresse — impossible à cacher sans VPN/proxy/Tor.");
  add("Page analysée", resp.pageHost || "(non déterminée)");
  add("Requêtes observées (session)", String(resp.totalRequests));
  add("Requêtes avec cookies", String(resp.cookieCount));

  if (resp.sentHeaders) {
    const keys = Object.keys(resp.sentHeaders);
    const interesting = ["User-Agent", "Accept", "Accept-Language", "Accept-Encoding",
                         "DNT", "Sec-Fetch-Mode", "Sec-Fetch-Site", "X-Goz-Probe"];
    for (const k of keys) {
      if (interesting.includes(k) || /cookie/i.test(k)) {
        add("En-tête → " + k, String(resp.sentHeaders[k]));
      }
    }
  } else {
    add("En-têtes envoyés", "(miroir httpbin.org inaccessible — vérifiez votre connexion)");
  }

  const trTitle = document.createElement("div");
  trTitle.className = "net-row";
  trTitle.innerHTML = "<strong>Domaines tierces appelées depuis cette page</strong>";
  el.appendChild(trTitle);
  if (!resp.trackers.length) {
    const none = document.createElement("div");
    none.className = "net-row net-ok";
    none.textContent = "✓ Aucune requête tierce observée pour ce domaine.";
    el.appendChild(none);
  } else {
    for (const [host, count] of resp.trackers) {
      const row = document.createElement("div");
      row.className = "net-row net-tracker";
      row.innerHTML = "<span>" + host + "</span><span>×" + count + "</span>";
      el.appendChild(row);
    }
  }
}

document.getElementById("btn-net-refresh").addEventListener("click", loadNetwork);
document.getElementById("btn-net-reset").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "resetNetwork" });
  loadNetwork();
});

analyze();
loadNetwork();
