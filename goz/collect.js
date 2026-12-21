/* collect.js — Collecte des données visibles par les scripts de fingerprinting.
   Chaque fonction retourne un objet { label, value, risk } où risk = 0..3
   (0 = banal / partagé par beaucoup d'utilisateurs, 3 = très discriminant). */

"use strict";

async function sha256Hex(str) {
  const data = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

const Collectors = {

  /* ---------- Général / navigator ---------- */
  async general() {
    const n = navigator;
    const items = [];
    items.push({ label: "User-Agent", value: n.userAgent, risk: 2 });
    items.push({ label: "Platform", value: n.platform, risk: 2 });
    items.push({ label: "Langue (navigator.language)", value: n.language, risk: 1 });
    items.push({ label: "Liste des langues", value: (n.languages || []).join(", "), risk: 2 });
    items.push({ label: "Do Not Track", value: String(n.doNotTrack || window.doNotTrack || "non défini"), risk: 0 });
    items.push({ label: "Cookie activés", value: String(n.cookieEnabled), risk: 0 });
    items.push({ label: "Online", value: String(n.onLine), risk: 0 });
    items.push({ label: "Hardware concurrency (CPU)", value: String(n.hardwareConcurrency), risk: 2 });
    items.push({ label: "Mémoire (Go)", value: n.deviceMemory ? String(n.deviceMemory) : "non supporté", risk: 2 });
    items.push({ label: "Max touch points", value: String(n.maxTouchPoints), risk: 1 });
    items.push({ label: "Vendors (navigator.vendor)", value: n.vendor || "(vide)", risk: 1 });
    // Firefox: appVendor/appCovert parfois présents ; on teste quelques propriétés exotiques
    if ("mozKeys" in n) items.push({ label: "Propriété mozKeys présente", value: "oui", risk: 0 });
    return items;
  },

  /* ---------- Écran / affichage ---------- */
  async screenInfo() {
    const items = [];
    items.push({ label: "Résolution écran", value: `${screen.width}×${screen.height}`, risk: 2 });
    items.push({ label: "Écran disponible", value: `${screen.availWidth}×${screen.availHeight}`, risk: 2 });
    items.push({ label: "Fenêtre intérieure", value: `${window.innerWidth}×${window.innerHeight}`, risk: 1 });
    items.push({ label: "Pixel ratio", value: String(window.devicePixelRatio), risk: 1 });
    items.push({ label: "Profondeur couleur", value: `${screen.colorDepth}/${screen.pixelDepth}`, risk: 0 });
    try {
      items.push({ label: "Couleur du média", value: matchMedia("(color)").matches ? "couleur" : "monochrome", risk: 0 });
      items.push({ label: "Contraste du média", value: matchMedia("(prefers-contrast)").media, risk: 0 });
      items.push({ label: "forced-colors", value: matchMedia("(forced-colors)").matches ? "activé" : "non", risk: 0 });
      items.push({ label: "update frequency", value: matchMedia("(update: fast)").matches ? "fast" : (matchMedia("(update: slow)").matches ? "slow" : "normal"), risk: 0 });
    } catch (e) { /* ignore */ }
    return items;
  },

  /* ---------- Préférences & timezone ---------- */
  async preferences() {
    const items = [];
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -new Date().getTimezoneOffset();
    items.push({ label: "Fuseau horaire", value: `${tz} (UTC${offset >= 0 ? "+" : ""}${offset / 60})`, risk: 2 });
    items.push({ label: "Préférence de langue (Accept-Language simulé)", value: (navigator.languages || [navigator.language]).join(","), risk: 1 });
    items.push({ label: "prefers-color-scheme", value: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", risk: 1 });
    items.push({ label: "prefers-reduced-motion", value: matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "no-preference", risk: 0 });
    return items;
  },

  /* ---------- Canvas fingerprint ---------- */
  async canvasFingerprint() {
    const items = [];
    try {
      const c = document.createElement("canvas");
      c.width = 300; c.height = 80;
      const ctx = c.getContext("2d");
      ctx.textBaseline = "top";
      ctx.font = "16px 'Arial'";
      ctx.fillStyle = "#f60";
      ctx.fillRect(10, 10, 80, 30);
      ctx.fillStyle = "#069";
      ctx.fillText("Cwm fjordbank glyphs vext quiz 😃", 2, 15);
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
      ctx.fillText("Cwm fjordbank glyphs vext quiz 😃", 4, 17);
      const g = ctx.createLinearGradient(0, 0, c.width, 0);
      g.addColorStop(0, "#f00"); g.addColorStop(1, "#00f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 50, c.width, 10);
      const dataUrl = c.toDataURL();
      const hash = await sha256Hex(dataUrl);
      items.push({ label: "Canvas 2D — hash SHA-256", value: hash, risk: 3 });
      items.push({ label: "Canvas 2D — longueur des données", value: String(dataUrl.length), risk: 1 });
      // Test texte (rendu dépend des polices installées)
      const c2 = document.createElement("canvas");
      c2.width = 200; c2.height = 40;
      const x2 = c2.getContext("2d");
      x2.font = "24px Arial";
      x2.fillText("abcdefghijklmnopqrstuvwxyz", 2, 25);
      items.push({ label: "Canvas texte — hash SHA-256", value: await sha256Hex(c2.toDataURL()), risk: 3 });
    } catch (e) {
      items.push({ label: "Canvas 2D", value: "erreur: " + e.message, risk: 0 });
    }
    return items;
  },

  /* ---------- WebGL ---------- */
  async webglInfo() {
    const items = [];
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) { items.push({ label: "WebGL", value: "non disponible", risk: 0 }); return items; }
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        items.push({ label: "GPU Vendor", value: gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL), risk: 3 });
        items.push({ label: "GPU Renderer", value: gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL), risk: 3 });
      } else {
        items.push({ label: "GPU (masqué)", value: gl.getParameter(gl.VENDOR) + " / " + gl.getParameter(gl.RENDERER), risk: 1 });
      }
      items.push({ label: "WebGL version", value: gl.getParameter(gl.VERSION), risk: 2 });
      items.push({ label: "GLSL version", value: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), risk: 2 });
      const exts = gl.getSupportedExtensions() || [];
      items.push({ label: "Extensions WebGL (" + exts.length + ")", value: exts.join(", "), risk: 3 });
    } catch (e) {
      items.push({ label: "WebGL", value: "erreur: " + e.message, risk: 0 });
    }
    return items;
  },

  /* ---------- Audio ---------- */
  async audioFingerprint() {
    const items = [];
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { items.push({ label: "Audio", value: "non supporté", risk: 0 }); return items; }
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const comp = ctx.createDynamicsCompressor();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(10000, ctx.currentTime);
      comp.threshold.setValueAtTime(-50, ctx.currentTime);
      comp.knee.setValueAtTime(40, ctx.currentTime);
      comp.ratio.setValueAtTime(12, ctx.currentTime);
      comp.attack.setValueAtTime(0, ctx.currentTime);
      comp.release.setValueAtTime(0.25, ctx.currentTime);
      osc.connect(comp);
      const analyser = ctx.createAnalyser();
      comp.connect(analyser);
      analyser.connect(ctx.destination);
      osc.start(0);
      await new Promise(r => setTimeout(r, 120));
      osc.stop(ctx.currentTime);
      const fdata = analyser.getFloatFrequencyData
        ? (() => { const a = new Float32Array(analyser.frequencyBinCount); analyser.getFloatFrequencyData(a); return Array.from(a).map(v => v.toFixed(5)).join(","); })()
        : "";
      const hash = await sha256Hex(fdata + "|" + ctx.sampleRate + "|" + ctx.state);
      items.push({ label: "Audio (DynamicsCompressor) — hash", value: hash, risk: 3 });
      items.push({ label: "Sample rate audio", value: String(ctx.sampleRate), risk: 2 });
      ctx.close();
    } catch (e) {
      items.push({ label: "Audio", value: "erreur: " + e.message, risk: 0 });
    }
    return items;
  },

  /* ---------- Fonts (détection par mesure de largeur) ---------- */
  async fontDetection() {
    const baseFonts = ["monospace", "sans-serif", "serif"];
    const testFonts = [
      "Arial", "Arial Black", "Verdana", "Tahoma", "Trebuchet MS", "Times New Roman",
      "Courier New", "Georgia", "Garamond", "Comic Sans MS", "Impact", "Lucida Console",
      "Microsoft Sans Serif", "Palatino", "Helvetica", "Helvetica Neue", "Menlo", "Monaco",
      "Copperplate", "Optima", "Futura", "Avenir", "Segoe UI", "Calibri", "Candara",
      "Consolas", "Constantia", "Corbel", "Franklin Gothic Medium", "Geneva",
      "Luminari", "Papyrus", "Rage Italic", "Rockwell", "Sylfaen", "Kristen ITC"
    ];
    const span = document.createElement("span");
    span.style.cssText = "position:absolute;left:-9999px;top:-9999px;font-size:72px;white-space:nowrap;visibility:hidden;";
    span.textContent = "mmmmmmmmmmlliWÃQÆþ";
    document.body.appendChild(span);
    const widths = {};
    for (const b of baseFonts) { span.style.fontFamily = b; widths[b] = span.offsetWidth + "x" + span.offsetHeight; }
    const detected = [];
    for (const f of testFonts) {
      for (const b of baseFonts) {
        span.style.fontFamily = `'${f}', ${b}`;
        if (span.offsetWidth + "x" + span.offsetHeight !== widths[b]) { detected.push(f); break; }
      }
    }
    span.remove();
    const items = [];
    items.push({ label: "Polices détectées (" + detected.length + ")", value: detected.join(", ") || "(aucune)", risk: 3 });
    return items;
  },

  /* ---------- DOM / CSS misc ---------- */
  async domMisc() {
    const items = [];
    try {
      const div = document.createElement("div");
      div.style.font = "13px sans-serif";
      const emWidth = (() => { div.style.width = "100em"; document.body.appendChild(div); const w = div.clientWidth; div.remove(); return w; })();
      items.push({ label: "Largeur de référence 'em' (font sans-serif 13px)", value: String(emWidth), risk: 2 });
    } catch (e) {}
    // localStorage / sessionStorage accessibles ?
    try { localStorage.setItem("__fp_test", "1"); localStorage.removeItem("__fp_test"); items.push({ label: "localStorage accessible", value: "oui", risk: 0 }); }
    catch (e) { items.push({ label: "localStorage accessible", value: "non (" + e.name + ")", risk: 0 }); }
    try { indexedDB.open("test", 1).onsuccess = function () { this.result.close(); }; items.push({ label: "IndexedDB", value: "disponible", risk: 0 }); }
    catch (e) { items.push({ label: "IndexedDB", value: "indisponible", risk: 0 }); }
    // Plugins / MIME types (legacy mais encore lus par certains fingerprinters)
    const plugins = [...(navigator.plugins || [])].map(p => p.name).join(", ");
    items.push({ label: "Plugins", value: plugins || "(aucun)", risk: 1 });
    const mimes = [...(navigator.mimeTypes || [])].map(m => m.type).join(", ");
    items.push({ label: "MIME types", value: mimes || "(aucun)", risk: 1 });
    return items;
  },

  /* ---------- API de devices / capteurs ---------- */
  async deviceAPIs() {
    const items = [];
    items.push({ label: "Battery API", value: typeof navigator.getBattery === "function" ? "disponible" : "absente", risk: 1 });
    items.push({ label: "Bluetooth API", value: "bluetooth" in navigator ? "disponible" : "absente", risk: 1 });
    items.push({ label: "USB API", value: "usb" in navigator ? "disponible" : "absente", risk: 1 });
    items.push({ label: "Serial API", value: "serial" in navigator ? "disponible" : "absente", risk: 1 });
    items.push({ label: "HID API", value: "hid" in navigator ? "disponible" : "absente", risk: 1 });
    items.push({ label: "WebRTC", value: "RTCPeerConnection" in window ? "disponible (peut révéler votre IP locale)" : "absente", risk: "RTCPeerConnection" in window ? 3 : 0 });
    items.push({ label: "Gamepad API", value: "getGamepads" in navigator ? "disponible" : "absente", risk: 0 });
    items.push({ label: "MediaDevices (cams/mics)", value: !!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) ? "disponible" : "absente", risk: 1 });
    items.push({ label: "SpeechSynthesis (voix)", value: "speechSynthesis" in window ? "disponible" : "absente", risk: 1 });
    return items;
  },

  /* ---------- Historique & navigation ---------- */
  async navigationInfo() {
    const items = [];
    items.push({ label: "Longueur de l'historique (local à ce domaine? non: global si même fenêtre)", value: String(history.length), risk: 1 });
    items.push({ label: "performance.now() (horloge haute résolution)", value: performance.now().toFixed(3), risk: 1 });
    return items;
  },

  /* ---------- Mesure de timing (vitesse CPU approximative) ---------- */
  async timingProbe() {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 5e6; i++) { x += Math.sqrt(i); }
    const dt = performance.now() - t0;
    return [{ label: "Benchmark CPU simple (ms pour 5M ops)", value: dt.toFixed(1) + " (résultat: " + x.toFixed(0) + ")", risk: 1 }];
  }
};

/* ---------- Réponses aux questions : « est-ce que les sites le savent ? » ---------- */
// Chaque donnée est classée en une seule catégorie (aucune ambiguïté pour l'utilisateur) :
//   KNOWN      → oui, les sites peuvent la lire directement
//   PARTIAL    → oui, mais seulement une version floutée / approximative
//   NO         → non, pas accessible au site (seulement à votre FAI, ou rien du tout)
const VERDICTS = {
  KNOWN:   { key: "known",   text: "Oui — le site peut le lire" },
  PARTIAL: { key: "partial", text: "Partiellement — version floutée uniquement" },
  NO:      { key: "no",      text: "Non — invisible pour le site" }
};

function buildQaResults(results, fingerprintHash) {
  // Indexe toutes les données collectées par libellé
  const flat = {};
  for (const sec of results) for (const it of sec.items) flat[it.label] = it.value;

  // Nombre de polices détectées (libellé "Polices détectées (N)")
  let detectedCount = "?";
  for (const label of Object.keys(flat)) {
    const m = label.match(/^Polices détectées \((\d+)\)/);
    if (m) { detectedCount = m[1]; break; }
  }

  const qa = [];
  const add = (question, verdict, answer) => qa.push({ question, ...verdict, answer });

  add("Quelle taille d'écran ont-ils ?", VERDICTS.KNOWN,
      `Écran ${flat["Résolution écran"] || "?"} — visible via screen.width/height. En Firefox (Resist Fingerprinting), c'est arrondi aux multiples de 200 px : ils connaissent la gamme, pas le pixel exact.`);
  add("Quel système d'exploitation ?", VERDICTS.KNOWN,
      `Via User-Agent / Platform : ${flat["Platform"] || "?"}. Ils ne lisent pas le nom brut de l'OS, mais le déduisent presque toujours de cette chaîne.`);
  add("Quel navigateur et quelle version ?", VERDICTS.KNOWN,
      `User-Agent + API spécifiques (WebKit/Blink/Firefox) : ${String(flat["User-Agent"] || "?").slice(0, 90)}…`);
  add("Ma langue et ma région ?", VERDICTS.KNOWN,
      `Langues : ${flat["Liste des langues"] || "?"} — Fuseau : ${flat["Fuseau horaire"] || "?"}. L'heure locale + le fuseau situent grossièrement votre zone géographique.`);
  add("La puissance de mon ordinateur ?", VERDICTS.PARTIAL,
      `Cœurs CPU : ${flat["Hardware concurrency (CPU)"] || "?"} (arrondi par Firefox). RAM : ${flat["Mémoire (Go)"] || "?"} Go (arrondie). La carte graphique réelle est masquée derrière un renderer générique si privacy.resistFingerprinting est actif.`);
  add("Mon adresse IP ?", VERDICTS.NO,
      "Le JavaScript de la page ne peut PAS lire votre IP. En revanche le SERVEUR la voit toujours (obligatoire pour vous répondre) → voir le panneau réseau « 🌐 Ce que le serveur voit ». Avec un VPN, il ne voit que l'IP du VPN.");
  add("Mes fichiers, historique, mots de passe ?", VERDICTS.NO,
      "Inaccessibles sans votre autorisation explicite (case File Picker). L'historique de navigation n'est plus lisible par les sites depuis les années 2010 (astuce CSS visited détectée et corrigée partout).");
  add("Ma webcam / mon micro ?", VERDICTS.NO,
      "Jamais activés sans permission. Les sites peuvent juste savoir si le matériel existe quand vous autorisez un accès — jamais en secret.");
  add("Ma batterie ?", VERDICTS.NO,
      "L'API Battery a été supprimée de Firefox (2022) précisément car elle servait au fingerprinting. Invisible désormais.");
  add("Les polices installées sur mon PC ?", VERDICTS.PARTIAL,
      `Détection indirecte (mesure de rendu texte) → ${detectedCount} police(s) détectée(s) ci-dessous. Firefox sans Resist Fingerprinting laisse les sites deviner votre liste réelle ; avec RFP activé, seules les polices standards sont visibles.`);
  add("Ma position GPS exacte ?", VERDICTS.NO,
      "Jamais sans votre accord explicite (Geolocation API demande une permission). Sans accord, ils déduisent seulement une zone approximative via fuseau horaire + langue + IP (le serveur localise votre IP à la ville près).");
  add("Mon adresse MAC / mes appareils Bluetooth ?", VERDICTS.NO,
      "Impossible depuis un site web : l'adresse MAC ne quitte jamais votre réseau local, et Bluetooth exige une interaction utilisateur. Les API USB/Serial/HID listées ci-dessous indiquent seulement si elles existent, pas ce qui y est branché.");
  add("Une empreinte unique me suivant partout ?", VERDICTS.KNOWN,
      "Oui : canvas, WebGL, audio, fonts, timezone combinés forment une empreinte quasi unique — même SANS cookie. C'est le but du scan ci-dessous : chaque ligne ●●● est une brique de cette empreinte. Votre hash global : " + String(fingerprintHash || "?").slice(0, 16) + "…");

  return qa;
}

async function runFullScan() {
  const sections = [
    { title: "🧭 Général (navigator)", fn: Collectors.general },
    { title: "🖥️ Écran & affichage", fn: Collectors.screenInfo },
    { title: "⚙️ Préférences & fuseau horaire", fn: Collectors.preferences },
    { title: "🎨 Canvas (empreinte graphique)", fn: Collectors.canvasFingerprint },
    { title: "🧊 WebGL (carte graphique)", fn: Collectors.webglInfo },
    { title: "🔊 Audio (empreinte sonore)", fn: Collectors.audioFingerprint },
    { title: "🔤 Polices installées", fn: Collectors.fontDetection },
    { title: "🧬 DOM & stockage", fn: Collectors.domMisc },
    { title: "📡 APIs appareils & capteurs", fn: Collectors.deviceAPIs },
    { title: "🕒 Navigation & timing", fn: async () => [...await Collectors.navigationInfo(), ...await Collectors.timingProbe()] }
  ];

  const results = [];
  for (const s of sections) {
    let items = [];
    try { items = await s.fn(); } catch (e) { items = [{ label: "Erreur", value: e.message, risk: 0 }]; }
    results.push({ title: s.title, items });
  }

  // Empreinte globale = hash de toutes les valeurs
  const allValues = results.flatMap(r => r.items.map(i => i.label + "=" + i.value)).join("|");
  const fingerprintHash = await sha256Hex(allValues);

  const qa = buildQaResults(results, fingerprintHash);
  return { results, fingerprintHash, qa };
}
