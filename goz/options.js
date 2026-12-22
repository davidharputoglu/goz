/* options.js — Page de réglages de GÖZ : langue et ville approximative par IP.
   Les réglages sont enregistrés automatiquement (storage.local) et partagés avec
   la popup et le script d'arrière-plan. */

"use strict";

const GEO_KEY = "gozGeoEnabled";   // même clé que background.js (désactivée par défaut)
let statusTimer = null;

function showMessage(text, ms, warn) {
  const el = document.getElementById("status");
  el.textContent = text;
  el.classList.toggle("warn", !!warn);
  el.classList.add("visible");
  if (statusTimer) clearTimeout(statusTimer);
  statusTimer = setTimeout(() => el.classList.remove("visible"), ms || 1800);
}

function showSaved() {
  showMessage(t("options_saved"), 1800, false);
}

function applyStaticI18n() {
  document.documentElement.lang = GOZ_I18N.lang;
  document.title = t("options_pageTitle");
  document.getElementById("opt-heading").textContent = t("options_heading");
  document.getElementById("opt-intro").textContent = t("options_intro");
  document.getElementById("opt-lang-title").textContent = t("lang_label");
  document.getElementById("opt-lang-hint").textContent = t("options_lang_hint");
  document.getElementById("opt-lang-auto").textContent = t("lang_auto");
  document.getElementById("opt-lang").setAttribute("aria-label", t("lang_label"));
  document.getElementById("opt-geo-title").textContent = t("options_geo_title");
  document.getElementById("geo-enabled-text").textContent = t("net_geo_toggle");
  document.getElementById("geo-hint").textContent = t("net_cityHint");
  document.getElementById("about-credits").textContent = t("popup_credits");
}

async function loadGeoEnabled() {
  try {
    const res = await api.storage.local.get(GEO_KEY);
    return !!(res && res[GEO_KEY]);
  } catch (e) {
    return false;
  }
}

async function saveGeoEnabled(enabled) {
  try { await api.storage.local.set({ [GEO_KEY]: enabled }); } catch (e) { /* ignore */ }
  try {
    // Prévient le script d'arrière-plan : il interroge ipwho.is (ou oublie la ville)
    await api.runtime.sendMessage({ type: "setGeoEnabled", enabled });
  } catch (e) { /* arrière-plan absent : la préférence est déjà enregistrée */ }
}

document.getElementById("opt-lang").addEventListener("change", async (ev) => {
  const pref = ev.target.value;
  await gozSaveLanguage(pref);
  await gozSetLanguage(pref);
  document.getElementById("opt-lang").value = GOZ_I18N.pref;
  applyStaticI18n();
  showSaved();
});

document.getElementById("geo-enabled").addEventListener("change", async (ev) => {
  const box = ev.target;
  const enabled = box.checked;
  if (enabled && !(await gozRequestGeoConsent())) {
    box.checked = false;
    showMessage(t("geo_consent_denied"), 3200, true);
    await saveGeoEnabled(false);
    return;
  }
  await saveGeoEnabled(enabled);
  showSaved();
});

(async () => {
  const pref = await gozLoadLanguagePref();
  await gozSetLanguage(pref);
  document.getElementById("opt-lang").value = GOZ_I18N.pref;
  applyStaticI18n();
  const prefGeo = await loadGeoEnabled();
  document.getElementById("geo-enabled").checked = prefGeo && (await gozHasGeoConsent());
})();
