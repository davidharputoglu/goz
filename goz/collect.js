/* collect.js — Collecte des données visibles par les scripts de fingerprinting.
   Chaque fonction retourne un tableau d'objets { label, value, risk } où risk = 0..3
   (0 = banal / partagé par beaucoup d'utilisateurs, 3 = très discriminant).
   Les libellés et textes passent par browser.i18n (en / fr / tr). */

"use strict";

/* Traduit une clé i18n. Si la clé manque, la clé est renvoyée telle quelle. */
function t(key, subs) {
  try {
    const msg = browser.i18n.getMessage(key, subs);
    return msg || key;
  } catch (e) {
    return key;
  }
}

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
    items.push({ id: "browser.ua", label: t("gen_userAgent"), value: n.userAgent, risk: 2 });
    items.push({ id: "os.platform", label: t("gen_platform"), value: n.platform, risk: 2 });
    items.push({ label: t("gen_language"), value: n.language, risk: 1 });
    items.push({ id: "langs", label: t("gen_languages"), value: (n.languages || []).join(", "), risk: 2 });
    items.push({ label: t("gen_dnt"), value: String(n.doNotTrack || window.doNotTrack || t("val_notDefined")), risk: 0 });
    items.push({ label: t("gen_cookies"), value: String(n.cookieEnabled), risk: 0 });
    items.push({ label: t("gen_online"), value: String(n.onLine), risk: 0 });
    items.push({ id: "cpu.cores", label: t("gen_cpu"), value: String(n.hardwareConcurrency), risk: 2 });
    items.push({ id: "mem.ram", label: t("gen_memory"), value: n.deviceMemory ? String(n.deviceMemory) : t("val_notSupported"), risk: 2 });
    items.push({ label: t("gen_touch"), value: String(n.maxTouchPoints), risk: 1 });
    items.push({ label: t("gen_vendor"), value: n.vendor || t("val_empty"), risk: 1 });
    if ("mozKeys" in n) items.push({ label: t("gen_mozkeys"), value: t("val_yes"), risk: 0 });
    return items;
  },

  /* ---------- Écran / affichage ---------- */
  async screenInfo() {
    const items = [];
    items.push({ id: "screen.res", label: t("scr_resolution"), value: `${screen.width}×${screen.height}`, risk: 2 });
    items.push({ label: t("scr_available"), value: `${screen.availWidth}×${screen.availHeight}`, risk: 2 });
    items.push({ label: t("scr_inner"), value: `${window.innerWidth}×${window.innerHeight}`, risk: 1 });
    items.push({ label: t("scr_pixelRatio"), value: String(window.devicePixelRatio), risk: 1 });
    items.push({ label: t("scr_colorDepth"), value: `${screen.colorDepth}/${screen.pixelDepth}`, risk: 0 });
    try {
      items.push({ label: t("scr_mediaColor"), value: matchMedia("(color)").matches ? t("val_color") : t("val_monochrome"), risk: 0 });
      items.push({ label: t("scr_mediaContrast"), value: matchMedia("(prefers-contrast)").media, risk: 0 });
      items.push({ label: t("scr_forcedColors"), value: matchMedia("(forced-colors)").matches ? t("val_enabled") : t("val_no"), risk: 0 });
      items.push({ label: t("scr_update"), value: matchMedia("(update: fast)").matches ? "fast" : (matchMedia("(update: slow)").matches ? "slow" : "normal"), risk: 0 });
    } catch (e) { /* ignore */ }
    return items;
  },

  /* ---------- Préférences & timezone ---------- */
  async preferences() {
    const items = [];
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -new Date().getTimezoneOffset();
    items.push({ id: "timezone", label: t("pref_timezone"), value: `${tz} (UTC${offset >= 0 ? "+" : ""}${offset / 60})`, risk: 2 });
    items.push({ label: t("pref_language"), value: (navigator.languages || [navigator.language]).join(","), risk: 1 });
    items.push({ label: t("pref_colorScheme"), value: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", risk: 1 });
    items.push({ label: t("pref_reducedMotion"), value: matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "no-preference", risk: 0 });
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
      items.push({ label: t("canvas_hash"), value: hash, risk: 3 });
      items.push({ label: t("canvas_len"), value: String(dataUrl.length), risk: 1 });
      const c2 = document.createElement("canvas");
      c2.width = 200; c2.height = 40;
      const x2 = c2.getContext("2d");
      x2.font = "24px Arial";
      x2.fillText("abcdefghijklmnopqrstuvwxyz", 2, 25);
      items.push({ label: t("canvas_textHash"), value: await sha256Hex(c2.toDataURL()), risk: 3 });
    } catch (e) {
      items.push({ label: t("canvas_label"), value: t("val_error", [e.message]), risk: 0 });
    }
    return items;
  },

  /* ---------- WebGL ---------- */
  async webglInfo() {
    const items = [];
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) { items.push({ label: t("webgl_label"), value: t("val_notAvailable"), risk: 0 }); return items; }
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        items.push({ label: t("webgl_vendor"), value: gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL), risk: 3 });
        items.push({ label: t("webgl_renderer"), value: gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL), risk: 3 });
      } else {
        items.push({ label: t("webgl_masked"), value: gl.getParameter(gl.VENDOR) + " / " + gl.getParameter(gl.RENDERER), risk: 1 });
      }
      items.push({ label: t("webgl_version"), value: gl.getParameter(gl.VERSION), risk: 2 });
      items.push({ label: t("webgl_glsl"), value: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), risk: 2 });
      const exts = gl.getSupportedExtensions() || [];
      items.push({ label: t("webgl_extensions", [String(exts.length)]), value: exts.join(", "), risk: 3 });
    } catch (e) {
      items.push({ label: t("webgl_label"), value: t("val_error", [e.message]), risk: 0 });
    }
    return items;
  },

  /* ---------- Audio ---------- */
  async audioFingerprint() {
    const items = [];
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { items.push({ label: t("audio_label"), value: t("val_notSupported"), risk: 0 }); return items; }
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
      items.push({ label: t("audio_hash"), value: hash, risk: 3 });
      items.push({ label: t("audio_rate"), value: String(ctx.sampleRate), risk: 2 });
      ctx.close();
    } catch (e) {
      items.push({ label: t("audio_label"), value: t("val_error", [e.message]), risk: 0 });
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
    items.push({
      id: "fonts.count",
      count: detected.length,
      label: t("fonts_label", [String(detected.length)]),
      value: detected.join(", ") || t("val_none"),
      risk: 3
    });
    return items;
  },

  /* ---------- DOM / CSS misc ---------- */
  async domMisc() {
    const items = [];
    try {
      const div = document.createElement("div");
      div.style.font = "13px sans-serif";
      const emWidth = (() => { div.style.width = "100em"; document.body.appendChild(div); const w = div.clientWidth; div.remove(); return w; })();
      items.push({ label: t("dom_em"), value: String(emWidth), risk: 2 });
    } catch (e) {}
    try { localStorage.setItem("__fp_test", "1"); localStorage.removeItem("__fp_test"); items.push({ label: t("dom_localStorage"), value: t("val_yes"), risk: 0 }); }
    catch (e) { items.push({ label: t("dom_localStorage"), value: t("val_noWith", [e.name]), risk: 0 }); }
    try { indexedDB.open("test", 1).onsuccess = function () { this.result.close(); }; items.push({ label: t("dom_indexeddb"), value: t("val_available"), risk: 0 }); }
    catch (e) { items.push({ label: t("dom_indexeddb"), value: t("val_unavailable"), risk: 0 }); }
    const plugins = [...(navigator.plugins || [])].map(p => p.name).join(", ");
    items.push({ label: t("dom_plugins"), value: plugins || t("val_none"), risk: 1 });
    const mimes = [...(navigator.mimeTypes || [])].map(m => m.type).join(", ");
    items.push({ label: t("dom_mimes"), value: mimes || t("val_none"), risk: 1 });
    return items;
  },

  /* ---------- API de devices / capteurs ---------- */
  async deviceAPIs() {
    const items = [];
    const avail = v => v ? t("val_available") : t("val_absent");
    items.push({ label: t("api_battery"), value: avail(typeof navigator.getBattery === "function"), risk: 1 });
    items.push({ label: t("api_bluetooth"), value: avail("bluetooth" in navigator), risk: 1 });
    items.push({ label: t("api_usb"), value: avail("usb" in navigator), risk: 1 });
    items.push({ label: t("api_serial"), value: avail("serial" in navigator), risk: 1 });
    items.push({ label: t("api_hid"), value: avail("hid" in navigator), risk: 1 });
    const rtc = "RTCPeerConnection" in window;
    items.push({ label: t("api_webrtc"), value: rtc ? t("api_webrtcOn") : t("val_absent"), risk: rtc ? 3 : 0 });
    items.push({ label: t("api_gamepad"), value: avail("getGamepads" in navigator), risk: 0 });
    items.push({ label: t("api_media"), value: avail(!!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices)), risk: 1 });
    items.push({ label: t("api_speech"), value: avail("speechSynthesis" in window), risk: 1 });
    return items;
  },

  /* ---------- Historique & navigation ---------- */
  async navigationInfo() {
    const items = [];
    items.push({ label: t("nav_history"), value: String(history.length), risk: 1 });
    items.push({ label: t("nav_perf"), value: performance.now().toFixed(3), risk: 1 });
    return items;
  },

  /* ---------- Mesure de timing (vitesse CPU approximative) ---------- */
  async timingProbe() {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 5e6; i++) { x += Math.sqrt(i); }
    const dt = performance.now() - t0;
    return [{ label: t("nav_bench"), value: t("nav_benchVal", [dt.toFixed(1), x.toFixed(0)]), risk: 1 }];
  }
};

/* ---------- Réponses aux questions : « est-ce que les sites le savent ? » ---------- */
// Chaque donnée est classée en une seule catégorie :
//   KNOWN      → oui, les sites peuvent la lire directement
//   PARTIAL    → oui, mais seulement une version floutée / approximative
//   NO         → non, pas accessible au site (seulement à votre FAI, ou rien du tout)
const VERDICTS = {
  KNOWN:   { key: "known",   text: "verdict.known" },
  PARTIAL: { key: "partial", text: "verdict.partial" },
  NO:      { key: "no",      text: "verdict.no" }
};

function buildQaResults(results, fingerprintHash) {
  // Indexe les données collectées qui portent un identifiant stable (indépendant de la langue)
  const flat = {};
  for (const sec of results) for (const it of sec.items) if (it.id) flat[it.id] = it;
  const val = (id, fallback) => (flat[id] && flat[id].value != null) ? String(flat[id].value) : (fallback || "?");
  const fontCount = flat["fonts.count"] && flat["fonts.count"].count != null ? String(flat["fonts.count"].count) : "?";

  const qa = [];
  const add = (questionKey, verdict, answerKey, subs) => qa.push({
    question: t(questionKey),
    ...verdict,
    answer: t(answerKey, subs || [])
  });

  add("qa_screen_q", VERDICTS.KNOWN, "qa_screen_a", [val("screen.res")]);
  add("qa_os_q", VERDICTS.KNOWN, "qa_os_a", [val("os.platform")]);
  add("qa_browser_q", VERDICTS.KNOWN, "qa_browser_a", [String(val("browser.ua")).slice(0, 90)]);
  add("qa_lang_q", VERDICTS.KNOWN, "qa_lang_a", [val("langs"), val("timezone")]);
  add("qa_cpu_q", VERDICTS.PARTIAL, "qa_cpu_a", [val("cpu.cores"), val("mem.ram")]);
  add("qa_ip_q", VERDICTS.NO, "qa_ip_a");
  add("qa_files_q", VERDICTS.NO, "qa_files_a");
  add("qa_media_q", VERDICTS.NO, "qa_media_a");
  add("qa_battery_q", VERDICTS.NO, "qa_battery_a");
  add("qa_fonts_q", VERDICTS.PARTIAL, "qa_fonts_a", [fontCount]);
  add("qa_gps_q", VERDICTS.NO, "qa_gps_a");
  add("qa_mac_q", VERDICTS.NO, "qa_mac_a");
  add("qa_unique_q", VERDICTS.KNOWN, "qa_unique_a", [String(fingerprintHash || "?").slice(0, 16)]);

  return qa;
}

async function runFullScan() {
  const sections = [
    { title: t("sec_general"), fn: Collectors.general },
    { title: t("sec_screen"), fn: Collectors.screenInfo },
    { title: t("sec_prefs"), fn: Collectors.preferences },
    { title: t("sec_canvas"), fn: Collectors.canvasFingerprint },
    { title: t("sec_webgl"), fn: Collectors.webglInfo },
    { title: t("sec_audio"), fn: Collectors.audioFingerprint },
    { title: t("sec_fonts"), fn: Collectors.fontDetection },
    { title: t("sec_dom"), fn: Collectors.domMisc },
    { title: t("sec_apis"), fn: Collectors.deviceAPIs },
    { title: t("sec_nav"), fn: async () => [...await Collectors.navigationInfo(), ...await Collectors.timingProbe()] }
  ];

  const results = [];
  for (const s of sections) {
    let items = [];
    try { items = await s.fn(); } catch (e) { items = [{ label: t("val_error", [e.message]), value: "", risk: 0 }]; }
    results.push({ title: s.title, items });
  }

  // Empreinte globale = hash de toutes les valeurs (les libellés ne changent pas entre deux scans)
  const allValues = results.flatMap(r => r.items.map(i => i.label + "=" + i.value)).join("|");
  const fingerprintHash = await sha256Hex(allValues);

  const qa = buildQaResults(results, fingerprintHash);
  return { results, fingerprintHash, qa };
}
