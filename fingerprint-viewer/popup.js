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

analyze();
