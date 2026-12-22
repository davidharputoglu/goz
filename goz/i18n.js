/* i18n.js — Traductions de l'extension (en / fr / tr) avec choix manuel de la langue.
   Langue « auto » = langue d'interface du navigateur (fr → fr, tr → tr, sinon en).
   La préférence est stockée dans storage.local (clé "gozLang"). */

"use strict";

const api = (typeof browser !== "undefined") ? browser : chrome;
const GOZ_LANGS = ["en", "fr", "tr"];
const GOZ_FALLBACK = "en";
const GOZ_STORAGE_KEY = "gozLang";

const GOZ_I18N = { lang: GOZ_FALLBACK, pref: "auto", messages: {}, fallback: {} };

/* Langue du navigateur, ramenée à en / fr / tr (anglais par défaut). */
function gozDetectLang() {
  let ui = GOZ_FALLBACK;
  try {
    ui = (api.i18n && api.i18n.getUILanguage && api.i18n.getUILanguage()) || GOZ_FALLBACK;
  } catch (e) { /* ignore */ }
  const base = String(ui).toLowerCase().split("-")[0];
  return GOZ_LANGS.includes(base) ? base : GOZ_FALLBACK;
}

async function gozFetchMessages(lang) {
  try {
    const url = api.runtime.getURL("_locales/" + lang + "/messages.json");
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

/* Charge la langue voulue : "auto", "en", "fr" ou "tr". Retourne la langue active. */
async function gozSetLanguage(pref) {
  const p = (pref === "en" || pref === "fr" || pref === "tr") ? pref : "auto";
  const lang = (p === "auto") ? gozDetectLang() : p;
  GOZ_I18N.pref = p;
  GOZ_I18N.lang = lang;

  if (!Object.keys(GOZ_I18N.fallback).length) {
    const fb = await gozFetchMessages(GOZ_FALLBACK);
    if (fb) GOZ_I18N.fallback = fb;
  }
  let msgs = null;
  if (lang === GOZ_FALLBACK) msgs = GOZ_I18N.fallback;
  else msgs = await gozFetchMessages(lang);
  if (!msgs || !Object.keys(msgs).length) msgs = GOZ_I18N.fallback;
  GOZ_I18N.messages = msgs || {};
  return lang;
}

/* Traduit une clé. Substitutions : $1, $2, etc. */
function t(key, subs) {
  const entry = GOZ_I18N.messages[key] || GOZ_I18N.fallback[key];
  let msg = entry && typeof entry.message === "string" ? entry.message : "";
  if (!msg) {
    try { msg = api.i18n.getMessage(key, subs) || ""; } catch (e) { msg = ""; }
  }
  if (!msg) return key;
  const list = Array.isArray(subs) ? subs : (subs == null ? [] : [subs]);
  return msg.replace(/\$(\d+)/g, (m, n) => {
    const i = Number(n) - 1;
    return (i >= 0 && i < list.length) ? String(list[i]) : m;
  });
}

async function gozLoadLanguagePref() {
  try {
    const res = await api.storage.local.get(GOZ_STORAGE_KEY);
    const v = res && res[GOZ_STORAGE_KEY];
    return (v === "en" || v === "fr" || v === "tr" || v === "auto") ? v : "auto";
  } catch (e) {
    return "auto";
  }
}

async function gozSaveLanguage(pref) {
  try {
    await api.storage.local.set({ [GOZ_STORAGE_KEY]: pref });
  } catch (e) { /* ignore */ }
}

/* ---------- Consentement « locationInfo » (ville via ipwho.is) ----------
   Firefox 140+ / Android 142+ : donnée déclarée dans le manifeste
   (data_collection_permissions.optional = ["locationInfo"]).
   Sans accord, ipwho.is n'est jamais contacté. Sur Chromium, il n'y a pas de
   consentement intégré : la fonction retourne true. */
async function gozHasGeoConsent() {
  try {
    if (!api.permissions || !api.permissions.getAll) return true;
    const all = await api.permissions.getAll();
    if (!all || !Array.isArray(all.data_collection)) return true; // Chromium : pas de consentement intégré
    return all.data_collection.includes("locationInfo");
  } catch (e) { return false; }
}

/* Demande l'accord à l'utilisateur (à appeler depuis un gestionnaire de clic ou
   de changement, la case cochée). Retourne true si l'accord est donné. */
async function gozRequestGeoConsent() {
  if (await gozHasGeoConsent()) return true;
  try {
    const granted = await api.permissions.request({ data_collection: ["locationInfo"] });
    return !!granted;
  } catch (e) {
    return false;
  }
}
