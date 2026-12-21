/* collect.js — Collecte des données visibles par les scripts de fingerprinting.
   Chaque fonction retourne un tableau d'objets { label, value, risk } où risk = 0..3
   (0 = banal / partagé par beaucoup d'utilisateurs, 3 = très discriminant).
   Les libellés et textes passent par browser.i18n (en / fr / tr). */

"use strict";

/* t(key, subs) est fourni par i18n.js (chargé avant ce fichier dans popup.html). */
async function sha256Hex(str) {
  const data = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/* Valeur traduite pour l'affichage, avec une forme canonique indépendante de la langue
   pour le hash global : tv("val_yes") s'affiche « oui » / « yes » / « evet », mais
   compte toujours comme "val_yes". Les paramètres peuvent être d'autres tv(). */
function tv(key, subs) {
  const list = Array.isArray(subs) ? subs : (subs == null ? [] : [subs]);
  const box = new String(t(key, subs));
  box.gozKey = key + (list.length
    ? "(" + list.map(p => (p != null && typeof p === "object" && typeof p.gozKey === "string") ? p.gozKey : String(p)).join(",") + ")"
    : "");
  return box;
}

/* Forme canonique d'une valeur pour le hash global (indépendante de la langue). */
function hashValue(v) {
  if (v != null && typeof v === "object" && typeof v.gozKey === "string") return v.gozKey;
  return String(v);
}

/* Adresse WebRTC masquée : nom mDNS (.local), 0.0.0.0, :: ou adresse nulle. */
function isHiddenRtcAddr(a) {
  return /\.local$/i.test(a) || a === "0.0.0.0" || /^0+:?:?0*$/.test(a) || a === "::";
}

/* Rassemble les candidats ICE WebRTC (sans serveur STUN : candidats locaux seulement).
   Retourne null si WebRTC est absente, sinon un tableau de chaînes candidates. */
function gatherWebrtcCandidates() {
  return new Promise(resolve => {
    if (typeof RTCPeerConnection === "undefined") { resolve(null); return; }
    let pc;
    try { pc = new RTCPeerConnection({ iceServers: [] }); } catch (e) { resolve(null); return; }
    const found = new Set();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try { pc.close(); } catch (e) {}
      resolve([...found]);
    };
    pc.onicecandidate = (ev) => {
      if (!ev.candidate) { finish(); return; }
      const c = ev.candidate.candidate || "";
      if (c) found.add(c);
    };
    try {
      pc.createDataChannel("goz");
      pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => finish());
    } catch (e) { finish(); }
    setTimeout(finish, 1500);
  });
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
    items.push({ label: t("gen_dnt"), value: n.doNotTrack || window.doNotTrack || tv("val_notDefined"), risk: 0 });
    items.push({ label: t("gen_cookies"), value: String(n.cookieEnabled), risk: 0 });
    items.push({ label: t("gen_online"), value: String(n.onLine), risk: 0 });
    items.push({ id: "cpu.cores", label: t("gen_cpu"), value: String(n.hardwareConcurrency), risk: 2 });
    items.push({ id: "mem.ram", label: t("gen_memory"), value: n.deviceMemory ? String(n.deviceMemory) : tv("val_notSupported"), risk: 2 });
    items.push({ label: t("gen_touch"), value: String(n.maxTouchPoints), risk: 1 });
    items.push({ label: t("gen_vendor"), value: n.vendor || tv("val_empty"), risk: 1 });
    if ("mozKeys" in n) items.push({ label: t("gen_mozkeys"), value: tv("val_yes"), risk: 0 });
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
      items.push({ label: t("scr_mediaColor"), value: matchMedia("(color)").matches ? tv("val_color") : tv("val_monochrome"), risk: 0 });
      items.push({ label: t("scr_mediaContrast"), value: matchMedia("(prefers-contrast)").media, risk: 0 });
      items.push({ label: t("scr_forcedColors"), value: matchMedia("(forced-colors)").matches ? tv("val_enabled") : tv("val_no"), risk: 0 });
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
      items.push({ label: t("canvas_label"), value: tv("val_error", [e.message]), risk: 0 });
    }
    return items;
  },

  /* ---------- WebGL ---------- */
  async webglInfo() {
    const items = [];
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) { items.push({ label: t("webgl_label"), value: tv("val_notAvailable"), risk: 0 }); return items; }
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
      items.push({ label: t("webgl_label"), value: tv("val_error", [e.message]), risk: 0 });
    }
    return items;
  },

  /* ---------- Audio ---------- */
  async audioFingerprint() {
    const items = [];
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { items.push({ label: t("audio_label"), value: tv("val_notSupported"), risk: 0 }); return items; }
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
      items.push({ label: t("audio_label"), value: tv("val_error", [e.message]), risk: 0 });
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
      value: detected.join(", ") || tv("val_none"),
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
    try { localStorage.setItem("__fp_test", "1"); localStorage.removeItem("__fp_test"); items.push({ label: t("dom_localStorage"), value: tv("val_yes"), risk: 0 }); }
    catch (e) { items.push({ label: t("dom_localStorage"), value: tv("val_noWith", [e.name]), risk: 0 }); }
    try { indexedDB.open("test", 1).onsuccess = function () { this.result.close(); }; items.push({ label: t("dom_indexeddb"), value: tv("val_available"), risk: 0 }); }
    catch (e) { items.push({ label: t("dom_indexeddb"), value: tv("val_unavailable"), risk: 0 }); }
    const plugins = [...(navigator.plugins || [])].map(p => p.name).join(", ");
    items.push({ label: t("dom_plugins"), value: plugins || tv("val_none"), risk: 1 });
    const mimes = [...(navigator.mimeTypes || [])].map(m => m.type).join(", ");
    items.push({ label: t("dom_mimes"), value: mimes || tv("val_none"), risk: 1 });
    return items;
  },

  /* ---------- API de devices / capteurs ---------- */
  async deviceAPIs() {
    const items = [];
    const avail = v => v ? tv("val_available") : tv("val_absent");
    items.push({ label: t("api_battery"), value: avail(typeof navigator.getBattery === "function"), risk: 1 });
    items.push({ label: t("api_bluetooth"), value: avail("bluetooth" in navigator), risk: 1 });
    items.push({ label: t("api_usb"), value: avail("usb" in navigator), risk: 1 });
    items.push({ label: t("api_serial"), value: avail("serial" in navigator), risk: 1 });
    items.push({ label: t("api_hid"), value: avail("hid" in navigator), risk: 1 });
    const rtc = "RTCPeerConnection" in window;
    items.push({ label: t("api_webrtc"), value: rtc ? tv("api_webrtcOn") : tv("val_absent"), risk: rtc ? 3 : 0 });
    items.push({ label: t("api_gamepad"), value: avail("getGamepads" in navigator), risk: 0 });
    items.push({ label: t("api_media"), value: avail(!!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices)), risk: 1 });
    items.push({ label: t("api_speech"), value: avail("speechSynthesis" in window), risk: 1 });
    return items;
  },

  /* ---------- Historique & navigation ---------- */
  async navigationInfo() {
    const items = [];
    items.push({ label: t("nav_history"), value: String(history.length), risk: 1 });
    items.push({ label: t("nav_perf"), value: performance.now().toFixed(3), risk: 1, volatile: true });
    return items;
  },

  /* ---------- Mesure de timing (vitesse CPU approximative) ---------- */
  async timingProbe() {
    const t0 = performance.now();
    let x = 0;
    for (let i = 0; i < 5e6; i++) { x += Math.sqrt(i); }
    const dt = performance.now() - t0;
    return [{ label: t("nav_bench"), value: t("nav_benchVal", [dt.toFixed(1), x.toFixed(0)]), risk: 1, volatile: true }];
  },

  /* ---------- WebRTC + Client Hints + permissions ---------- */
  async webrtcInfo() {
    const items = [];

    // Client Hints (User-Agent Client Hints)
    const uad = navigator.userAgentData;
    if (uad) {
      const brands = (uad.brands || []).map(b => b.brand + " " + b.version).join(", ") || tv("val_none");
      items.push({ label: t("hints_brands"), value: brands, risk: 2 });
      items.push({ label: t("hints_mobile"), value: uad.mobile ? tv("val_yes") : tv("val_no"), risk: 1 });
      items.push({ label: t("hints_platform"), value: uad.platform || tv("val_unknown"), risk: 2 });
    } else {
      items.push({ label: t("hints_brands"), value: tv("val_notSupported"), risk: 0 });
    }

    // État des permissions sensibles (demandées ou non à l'utilisateur)
    const permState = async (name) => {
      try {
        if (!navigator.permissions || !navigator.permissions.query) return tv("val_unknown");
        const st = await navigator.permissions.query({ name });
        if (st.state === "granted") return tv("val_granted");
        if (st.state === "denied") return tv("val_denied");
        return tv("val_prompt");
      } catch (e) { return tv("val_unknown"); }
    };
    items.push({ label: t("perm_geo"), value: await permState("geolocation"), risk: 1 });
    items.push({ label: t("perm_camera"), value: await permState("camera"), risk: 1 });
    items.push({ label: t("perm_mic"), value: await permState("microphone"), risk: 1 });

    // Candidats WebRTC : une IP locale non masquée est une fuite possible
    const cands = await gatherWebrtcCandidates();
    if (!cands || !cands.length) {
      items.push({ label: t("rtc_candidates"), value: tv("val_none"), risk: 0, volatile: true });
      items.push({ label: t("rtc_leak"), value: tv("rtc_leakNo"), risk: 0 });
    } else {
      const parsed = cands.map(c => {
        const p = c.split(" ");
        return { addr: p[4] || "?", typ: p[7] || "?" };
      });
      const real = parsed.filter(x => x.addr && x.addr !== "?" && !isHiddenRtcAddr(x.addr) && x.typ !== "relay");
      const mdns = parsed.filter(x => /\.local$/i.test(x.addr));
      const shown = [...new Set(parsed.map(x => x.addr + " (" + x.typ + ")"))].join(", ");
      // Les noms mDNS (.local) sont aléatoires à chaque scan : cette ligne est exclue du hash global.
      items.push({ label: t("rtc_candidates"), value: shown, risk: real.length ? 3 : 1, volatile: true });
      if (real.length) {
        const ips = [...new Set(real.map(x => x.addr))].join(", ");
        items.push({ label: t("rtc_leak"), value: tv("rtc_leakYes", [ips]), risk: 3 });
      } else if (mdns.length) {
        items.push({ label: t("rtc_leak"), value: tv("rtc_mdns"), risk: 0 });
      } else {
        items.push({ label: t("rtc_leak"), value: tv("rtc_leakNo"), risk: 0 });
      }
    }
    return items;
  },

  /* ---------- Cohérence anti-falsification (inspiré de CreepJS) ---------- */
  async consistencyCheck() {
    const n = navigator;
    const ua = String(n.userAgent || "");
    const plat = String(n.platform || "");
    const details = [];
    let bad = 0;

    // 1. navigator.webdriver : signal d'automatisation
    const wd = !!n.webdriver;
    if (wd) bad++;
    details.push({ label: t("coh_webdriver"), value: wd ? tv("coh_webdriverOn") : tv("coh_webdriverOff"), risk: wd ? 3 : 0 });

    // 2. Indice headless dans le User-Agent
    const hl = /headless/i.test(ua);
    if (hl) bad++;
    details.push({ label: t("coh_headless"), value: hl ? tv("val_yes") : tv("val_no"), risk: hl ? 3 : 0 });

    // 3. Cohérence User-Agent / navigator.platform
    let uaOs = "unknown";
    if (/Windows NT/i.test(ua)) uaOs = "windows";
    else if (/Android/i.test(ua)) uaOs = "android";
    else if (/iPhone|iPad|iPod/i.test(ua)) uaOs = "ios";
    else if (/Mac OS X|Macintosh/i.test(ua)) uaOs = "mac";
    else if (/CrOS/i.test(ua)) uaOs = "chromeos";
    else if (/Linux/i.test(ua)) uaOs = "linux";
    let platOs = "unknown";
    if (/^win/i.test(plat)) platOs = "windows";
    else if (/^mac/i.test(plat)) platOs = "mac";
    else if (/^iphone|^ipad|^ipod/i.test(plat)) platOs = "ios";
    else if (/android/i.test(plat)) platOs = "android";
    else if (/cros/i.test(plat)) platOs = "chromeos";
    else if (/linux/i.test(plat)) platOs = "linux";
    const osKnown = uaOs !== "unknown" && platOs !== "unknown";
    const osOk = !osKnown || uaOs === platOs;
    if (!osOk) bad++;
    details.push({
      label: t("coh_uaPlatform"),
      value: osOk ? tv("coh_consistent") : tv("coh_uaMismatch", [tv("os_" + uaOs), tv("os_" + platOs)]),
      risk: osOk ? 0 : 2
    });

    // 4. Cohérence tactile / User-Agent mobile
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    const touch = Number(n.maxTouchPoints || 0);
    const touchOk = !(mobileUa && touch === 0);
    if (!touchOk) bad++;
    details.push({
      label: t("coh_touch"),
      value: touchOk ? tv("coh_consistent") : tv("coh_touchMismatch", [String(touch), mobileUa ? tv("val_yes") : tv("val_no")]),
      risk: touchOk ? 0 : 2
    });

    // 5. Cohérence des langues (navigator.language présent dans navigator.languages)
    const lang = String(n.language || "");
    const langs = (n.languages || []).map(String);
    const langOk = !lang || !langs.length || langs.some(l => l.toLowerCase().split("-")[0] === lang.toLowerCase().split("-")[0]);
    if (!langOk) bad++;
    details.push({
      label: t("coh_lang"),
      value: langOk ? tv("coh_consistent") : tv("coh_langMismatch", [lang, langs.join(", ")]),
      risk: langOk ? 0 : 1
    });

    // 6. Valeurs CPU / RAM plausibles
    const cores = Number(n.hardwareConcurrency || 0);
    const ram = n.deviceMemory ? Number(n.deviceMemory) : null;
    const ramOk = ram === null || [0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].includes(ram);
    const coresOk = cores === 0 || (Number.isInteger(cores) && cores > 0 && cores <= 256);
    const hwOk = ramOk && coresOk;
    if (!hwOk) bad++;
    details.push({
      label: t("coh_cpu"),
      value: hwOk ? tv("coh_consistent") : tv("coh_cpuMismatch", [String(cores), ram === null ? tv("val_notSupported") : String(ram)]),
      risk: hwOk ? 0 : 2
    });

    const summary = {
      label: t("coh_summary", [String(bad)]),
      value: bad ? tv("coh_some", [String(bad)]) : tv("coh_none"),
      risk: bad ? 3 : 0
    };
    return [summary, ...details];
  }
};

/* ---------- Réponses aux questions : « est-ce que les sites le savent ? » ---------- */
// Chaque donnée est classée en une seule catégorie :
//   KNOWN      → oui, les sites peuvent la lire directement
//   PARTIAL    → oui, mais seulement une version floutée / approximative
//   NO         → non, pas accessible au site (seulement à votre FAI, ou rien du tout)
const VERDICTS = {
  KNOWN:   { key: "known",   text: "verdict_known" },
  PARTIAL: { key: "partial", text: "verdict_partial" },
  NO:      { key: "no",      text: "verdict_no" }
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

/* Table locale de rareté : multiplicateur appliqué au poids de base d'une donnée.
   Valeur courante (partagée par beaucoup de visiteurs) → < 1 ; valeur rare → > 1.
   Ce n'est pas une mesure statistique réelle : c'est une correction locale pour
   que les valeurs rares comptent plus que les valeurs courantes. */
function rarityFactor(item) {
  const id = item.id || "";
  const v = String(item.value == null ? "" : item.value).toLowerCase();

  if (id === "os.platform") {
    if (/^win/.test(v)) return 0.7;                 // Windows : majorité des visiteurs
    if (/^mac/.test(v)) return 1.0;
    if (/linux|x11|android|iphone|ipad|ipod/.test(v)) return 1.3;
    return 1.2;
  }
  if (id === "screen.res") {
    const common = ["1920×1080", "1366×768", "1536×864", "1440×900", "1280×720", "1600×900",
                    "2560×1440", "390×844", "412×915", "360×800", "3840×2160"];
    return common.includes(v) ? 0.7 : 1.4;
  }
  if (id === "langs") {
    const n = v ? v.split(",").length : 0;
    return n >= 3 ? 1.3 : n === 1 ? 0.8 : 1.0;
  }
  if (id === "cpu.cores") {
    const n = Number(v);
    if (n === 4 || n === 8) return 0.7;
    if (n === 2 || n === 16) return 1.1;
    return n ? 1.4 : 1.0;
  }
  if (id === "mem.ram") {
    const n = Number(v);
    if (n === 8) return 0.8;
    if (n === 4 || n === 16) return 1.0;
    return n ? 1.3 : 1.0;
  }
  if (id === "timezone") {
    return /^(europe\/paris|europe\/london|europe\/berlin|europe\/madrid|europe\/rome|europe\/istanbul|america\/new_york|america\/chicago|america\/los_angeles|asia\/tokyo)\b/.test(v)
      ? 0.8 : 1.2;
  }
  if (id === "fonts.count") {
    const n = item.count != null ? Number(item.count) : 0;
    if (n === 0) return 0.7;                        // peu de polices visibles : peu discriminant
    if (n >= 20) return 1.4;
    return 1.1;
  }
  if (item.risk === 3) return 1.25;                 // Canvas, WebGL, Audio : quasi uniques
  return 1.0;
}

/* Texte canonique haché pour l'empreinte globale : indépendant de la langue de
   l'interface et stable entre deux scans (les valeurs marquées volatile sont exclues). */
function fingerprintInput(results) {
  const parts = [];
  results.forEach((r, si) => r.items.forEach((it, ii) => {
    if (it.volatile) return;
    parts.push((it.id || ("s" + si + "." + ii)) + "=" + hashValue(it.value));
  }));
  return parts.join("|");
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
    { title: t("sec_nav"), fn: async () => [...await Collectors.navigationInfo(), ...await Collectors.timingProbe()] },
    { title: t("sec_webrtc"), fn: Collectors.webrtcInfo },
    { title: t("sec_coherence"), fn: Collectors.consistencyCheck }
  ];

  const results = [];
  for (const s of sections) {
    let items = [];
    try { items = await s.fn(); } catch (e) { items = [{ label: t("val_error", [e.message]), value: "", risk: 0 }]; }
    results.push({ title: s.title, items });
  }

  // Empreinte globale = hash stable des données, indépendant de la langue de GÖZ.
  // - les libellés traduits ne comptent pas : on utilise des clés fixes (id ou position) ;
  // - les valeurs traduites passent par tv() : même forme canonique dans les 3 langues ;
  // - les valeurs volatiles (temps de mesure, noms mDNS aléatoires) sont exclues.
  const fingerprintHash = await sha256Hex(fingerprintInput(results));

  // Estimation locale d'unicité : poids de base (risk) × rareté locale de la valeur.
  // Une valeur courante (Windows, 1920×1080, 4 cœurs…) compte moins ; une valeur rare compte plus.
  let bits = 0;
  for (const r of results) for (const it of r.items) {
    if (typeof it.risk !== "number") continue;
    const base = it.risk === 3 ? 1.5 : it.risk === 2 ? 0.75 : it.risk === 1 ? 0.25 : 0;
    if (!base) continue;
    bits += base * rarityFactor(it);
  }
  bits = Math.round(bits * 10) / 10;
  const levelKey = bits < 11 ? "entropy_low" : bits < 22 ? "entropy_medium" : bits < 33 ? "entropy_high" : "entropy_veryHigh";

  const qa = buildQaResults(results, fingerprintHash);
  return { results, fingerprintHash, qa, entropy: { bits, levelKey } };
}
