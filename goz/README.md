# 👁 GÖZ — See what websites see about you

> **GÖZ** means “the eye” in Turkish.

**🇬🇧 English** · [🇫🇷 Français](#-français) · [🇹🇷 Türkçe](#-türkçe)

**Version 0.1.0** · Firefox 140+ (computer) · Firefox for Android 142+ · Chrome, Edge, Brave, Opera, Vivaldi · 100 % local · MIT License

This README is available in three languages: 🇬🇧 English (first), 🇫🇷 French, and 🇹🇷 Turkish.

---

## 🇬🇧 English

### About GÖZ

**GÖZ** is a privacy extension for Firefox and Chromium browsers. It shows what a
website can learn about your browser through JavaScript — the **digital fingerprint**
(or *fingerprinting*) — and what the server receives without JavaScript. It also
gives simple answers to 13 common questions and computes one global SHA-256
fingerprint. **Everything is analysed on your device.**

A website can read, for example:

- your screen, operating system, browser, languages and time zone;
- what your graphics card draws (Canvas, WebGL);
- what your sound card produces (AudioContext);
- your installed fonts, available device APIs and approximate CPU speed.

Each value is not secret. But **the combination** is often unique. Two sites that
receive the same combination can recognise you without cookies, even after a browser
restart. GÖZ replays these reads locally, classifies them by risk and shows your hash.
Change your settings or extensions, and the hash changes.

### Features (version 0.1.0)

- **❓ Quick answers (13 questions)** — yes / partially / no, in simple words, for questions such as “Can a website read my IP address?” or “Do websites know my fonts?”
- **Fingerprint scan — 12 sections** — General (navigator), Screen, Preferences and time zone, Canvas, WebGL, Audio, Fonts, DOM and storage, Device APIs, Navigation and timing, WebRTC and Client Hints, Consistency (anti-spoofing).
- **Global SHA-256 fingerprint** — one hash for all collected values (`crypto.subtle`).
- **Risk levels** — 1 to 3 dots ● (green, yellow, orange, red) for each value.
- **🌐 Network panel “What the server sees”** — public IP, headers really sent, requests observed, requests with cookies, third-party domains called by the page, and an **optional approximate city** (checkbox, off by default).
- **⚖️ Local uniqueness estimate (entropy)** — in bits, with more weight for rare values than for common ones.
- **🛡️ Consistency, WebRTC and Client Hints** — detects simple inconsistencies (webdriver, headless, UA/platform, touch, languages, CPU/RAM), local WebRTC candidates and local IP leak, Client Hints (`userAgentData`, `Sec-CH-UA`), permission states.
- **🔗 External test sites** — clickable links (new tab) for what GÖZ cannot see alone: BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique, CreepJS, DNS Leak Test, Wireshark.
- **📤 Exports** — full JSON to the clipboard, CSV file `fingerprint.csv`, and one `.txt` report for the current page (date, host, public IP, city if the checkbox is on, requests and cookies, headers sent, third-party domains with counts, global hash and entropy).
- **🌍 Languages** — English (default), French, Turkish. Automatic from the browser language, or manual choice, remembered.
- **⚙️ Options page** — language and the IP-city checkbox, saved automatically.
- **Credits** — David HARPUTOGLU, with AI assistance; MIT license.

### Installation

GÖZ is **not yet published** on addons.mozilla.org (AMO) or on the Chrome Web Store.
Install it from this repository in two steps.

#### Step 1 — Get the files and build the packages

You need `git`, `bash` and `zip` (Linux, macOS, or WSL on Windows). Open a terminal
in the folder where you want the project, then run:

```bash
git clone https://github.com/davidharputoglu/goz.git
cd goz
./scripts/build.sh
```

The script creates:

| Path | What it is |
|---|---|
| `dist/firefox/` | Folder for Firefox (Manifest V2) |
| `dist/goz-0.1.0-firefox.xpi` | Firefox package to sign on AMO |
| `dist/chrome/` | Folder for Chrome, Edge, Brave, Opera and Vivaldi (Manifest V3) |
| `dist/goz-0.1.0-chrome.zip` | Chromium package for the Chrome Web Store |

> No `git`? On GitHub, click **Code → Download ZIP**, unzip the archive, then run
> `./scripts/build.sh` inside the folder (on Windows, use WSL or Git Bash).
>
> `dist/` is not stored in git: the build script always recreates it.

#### Step 2 — Load GÖZ in your browser

##### 🦊 Firefox (140 and later, computer)

GÖZ uses `goz/manifest.json` (Manifest V2). You have two methods.

**Method A — temporary add-on (quick, removed when Firefox closes)**

1. Open Firefox and type `about:debugging#/runtime/this-firefox` in the address bar. Press Enter.
2. Click **“Load Temporary Add-on…”**.
3. Select the file `goz/manifest.json` (or `dist/firefox/manifest.json`).
4. GÖZ appears in the list with the 👁 icon. Click the puzzle-piece icon (Extensions) in the toolbar and pin **👁 GÖZ**.

**Method B — signed XPI (stays after a restart)**

1. Create a free developer account on [addons.mozilla.org/developers](https://addons.mozilla.org/developers/).
2. Click **“Submit a New Add-on”**, then choose **“On your own”** (unlisted, personal use).
3. Upload `dist/goz-0.1.0-firefox.xpi`.
4. Wait for Mozilla to sign the file, then download the signed `.xpi`.
5. In Firefox, open `about:addons`, click the gear icon ⚙️ → **“Install Add-on From File…”**, select the signed `.xpi`, then click **“Add”**.

> Developers: `npx --yes web-ext run --source-dir dist/firefox` starts a test Firefox
> with GÖZ already loaded.

##### 🤖 Firefox for Android (142 and later)

GÖZ works on Firefox for Android 142 and later. The manifest declares
`browser_specific_settings.gecko_android` (minimum version `142.0`), and the popup
fits the phone screen: on Android it opens as an overlay from the browser menu.

1. Install GÖZ from addons.mozilla.org (listed or unlisted) in Firefox for Android:
   open the add-on page on the phone and tap **Add to Firefox**. Submit
   `dist/goz-0.1.0-firefox.xpi` to AMO.
2. In Firefox for Android, open the menu ⋮ → **Extensions** → **GÖZ**.
3. The popup opens over the page and runs the scan. The **⬇ Report (.txt)** button
   saves the file in the phone's Downloads folder.

> Developers: `npx --yes web-ext run --source-dir dist/firefox --target firefox-android`
> runs GÖZ on a connected Android phone (USB debugging on).

##### 🟠 Chrome (and Chromium)

GÖZ uses the Manifest V3 folder `dist/chrome/` (its `manifest.json` is the Chrome one).

1. Open `chrome://extensions` in the address bar.
2. Turn on **Developer mode** (switch on the Extensions page).
3. Click **Load unpacked**.
4. Select the folder `dist/chrome/` — the folder that directly contains `manifest.json`. Do not select the parent folder.
5. GÖZ appears in the list. Click the puzzle-piece icon (Extensions) in the toolbar and pin **👁 GÖZ**.
6. Some Chrome launches show a “Disable developer mode extensions” notice: click ✕ or **Cancel** to keep GÖZ. Never click “Disable”.

##### 🟦 Edge (Microsoft Edge)

1. Type `edge://extensions` in the address bar.
2. Turn on **Developer mode** (switch on the Extensions page).
3. Click **Load unpacked**.
4. Select the folder `dist/chrome/`.
5. In the toolbar, click the Extensions icon (puzzle piece), find GÖZ, then click the eye icon → **Show in toolbar**.

##### 🦁 Brave

1. Type `brave://extensions` in the address bar.
2. Turn on **Developer mode** (switch on the Extensions page).
3. Click **Load unpacked**.
4. Select the folder `dist/chrome/`.
5. Click the puzzle-piece icon in the toolbar, then pin **👁 GÖZ**.

##### 🔴 Opera

1. Type `opera://extensions` in the address bar (or menu → Extensions).
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select the folder `dist/chrome/`.
5. Pin **👁 GÖZ** from the Extensions menu (puzzle-piece icon).

##### 🟣 Vivaldi

1. Type `vivaldi://extensions` in the address bar.
2. Turn on **Developer mode** (switch on the Extensions page).
3. Click **Load unpacked**.
4. Select the folder `dist/chrome/`.
5. Pin **👁 GÖZ** from the Extensions menu (puzzle-piece icon).

##### 🧭 Safari (macOS) — not available yet

Safari cannot load the Firefox or Chrome packages directly. A conversion with Xcode on a Mac is required:

1. In Terminal, run `xcrun safari-web-extension-converter dist/chrome`.
2. Open the generated Xcode project, choose your developer team, then build and run it.
3. In Safari: **Settings → Advanced → Show features for web developers**. Then open **Safari → Settings → Developer** and enable the GÖZ extension.
4. Distribution needs an Apple Developer account. This step is not automated in this repository.

##### Updating after a code change

- **Firefox temporary add-on**: click **Reload** in `about:debugging`.
- **Chrome, Edge, Brave, Opera, Vivaldi**: on the Extensions page, click the **Reload** button (circular arrow) on the GÖZ card, then reopen the popup.
- After changing translations or a manifest: run `./scripts/build.sh` again and repeat the load step.

### How to use GÖZ

1. Click **👁 GÖZ** in the toolbar. The scan starts automatically; the status line says “Analysis complete — N very discriminating data point(s) detected.”
2. Top blocks: the **global fingerprint hash**, the **local entropy estimate**, and the **13-question quick answers** block (❓ Do websites know it?).
3. Toolbar buttons: **↻ Re-analyze**, **📋 Copy (JSON)**, **⬇ Export CSV**, **⬇ Report (.txt)**, **⚙️ Settings**.
   The **⬇ Report (.txt)** button downloads one text file for the current page only (`<host>-report.txt`, or `<host>-table.txt` for the table layout): report date, host, first and last visit, public IP, approximate city (only if the checkbox is on), requests observed and requests with cookies, headers sent, third-party domains with their counts, global hash and entropy. The file name contains `report` or `table` in the interface language (`rapport`/`tableau` in French, `rapor`/`tablo` in Turkish). Next to the button, two menus let you pick the length (**Short**, **Medium**, **Long**) and the layout (**Written report** or **Table**) each time you export; the choice is not saved. Short gives the essentials; Medium adds visits, headers and third-party domains; Long adds the 13 answers and the main fingerprint values. The report is written in the interface language (the browser language by default: English, French or Turkish).
4. **🌐 What the server sees** (network panel):
   - public IP address;
   - approximate city — shown only when the checkbox is ticked; otherwise the row says “off”;
   - analyzed page, requests observed, requests with cookies;
   - headers really sent (`User-Agent`, `Accept`, `Accept-Language`, `Cookie`, `Sec-CH-UA`, …);
   - third-party domains called by the page, with counts;
   - buttons **↻ Refresh network** and **🗑 Clear observed history**;
   - checkbox **“Look up my approximate city via ipwho.is (external service — sends my IP address to ipwho.is)”** — **off by default**.
5. **🔗 What GÖZ cannot see: external test sites** — clickable links that open in a new tab; each link says what it tests. They are contacted only when you click them.
6. **The 12 collection sections** — each line shows a label, a value and risk dots (● green → red).
7. Footer **ℹ️ About & limitations** — reminder of how GÖZ works, its limits, and the list of external services.
8. **Language menu** (top right): Automatic (browser), English, Français, Türkçe. The choice is stored in `gozLang`.
9. **Options page**: change the language and the city checkbox; each change is saved automatically. Open it with **⚙️ Settings** in the popup, or from the browser's extension menu (**Options / Settings**).

### Privacy: what leaves your browser

- **The analysis stays on your device.** No account, no GÖZ server, no analytics, no telemetry.
- **Network panel** contacts `api.ipify.org` (public IP only) and `httpbin.org/header` (the headers really sent). The city lookup via `ipwho.is` happens **only** when you tick the checkbox in the network panel or in the settings page **and accept the location data consent request** (Firefox built-in consent): your IP address is then sent to `ipwho.is`. Without this consent, `ipwho.is` is never contacted. These requests reveal your IP address to those services, like any website you visit.
- **External test sites** are contacted only when you click their link.
- **Storage**: `storage.local` keeps your language (`gozLang`) and the city checkbox (`gozGeoEnabled`). `storage.session` keeps the network state for the session. No browsing history is stored.
- **Firefox data collection declaration**: the manifest sets `data_collection_permissions` with `required: ["none"]` and `optional: ["locationInfo"]`. GÖZ collects no personal data for the developer and transmits no analysis result. The city is requested from `ipwho.is` only after you agree to the location data request (`permissions.request`). If you remove this permission in `about:addons`, the checkbox is cleared and `ipwho.is` is no longer contacted.
- **Uninstall**: removing the extension deletes this local data.

### Limitations (honest)

- **No TLS/JA3 fingerprint and no DNS leak test**: an extension cannot read the TLS handshake or DNS queries. These tests need a server; the popup links to external sites for them.
- **Approximate city by IP**: optional data from the external service `ipwho.is`; it is a city, not a GPS position.
- **Entropy is a local estimate**: a weighted sum of discrimination power, not a comparison with a real visitor database. For a real uniqueness score, use Cover Your Tracks or AmIUnique.
- **No network latency or fine server-side measurement.**
- **No server-side deductions**: GÖZ does not show how a server crosses your IP, User-Agent and requests.
- **WebRTC without STUN**: shows local candidates (local address or mDNS name); it does not test STUN leaks.
- **Heuristic consistency**: detects simple inconsistencies (webdriver, headless, UA/platform, touch, languages, CPU/RAM); it does not prove that a Canvas is spoofed.
- **Network panel**: covers the active page's third-party domains; it does not show third-party cookies in detail.
- **Observer, not a blocker**: GÖZ shows; it does not block trackers and does not change your fingerprint.

To go further: Cover Your Tracks (EFF), BrowserLeaks, uBlock Origin, Canvas Blocker.

### Quick FAQ

**Does GÖZ send my data somewhere?**
No. The analysis and results stay in the popup. The network panel contacts `api.ipify.org` (IP only) and `httpbin.org/header` (headers). `ipwho.is` (city) is called only if you tick the city checkbox and accept the location data consent request. External test sites open only when you click them. There is no GÖZ server.

**Why doesn't JavaScript see my IP address?**
A page script cannot read the source IP address of its connection; the server sees it. GÖZ shows it in the network panel, not in the JavaScript scan.

**Can I load `goz/` directly in Chrome?**
No. Chrome expects a Manifest V3 `manifest.json`: select `dist/chrome/` after running `./scripts/build.sh`. Firefox loads `goz/manifest.json` (Manifest V2) directly.

**Does the hash change on every scan?**
No. The hash is stable as long as your data does not change. It changes when you change settings, extensions, fonts, screen or language preferences.

**How is the extension language chosen?**
By default (“Automatic”), GÖZ follows the browser interface language: French → French, Turkish → Turkish, otherwise English. You can force English, Français or Türkçe in the popup menu or in the options page. The choice is remembered.

**Does GÖZ work on all browsers?**
It is ready for Firefox 140+ on a computer, Firefox for Android 142+, and Chromium browsers (Chrome, Edge, Brave, Opera, Vivaldi). Safari needs a conversion with Xcode on macOS (not automated here).

### About and credits

- **Name**: GÖZ is the Turkish word for “eye”.
- **Author**: David HARPUTOGLU — <kasparof57@gmail.com>
- **Made with AI assistance.**
- **License**: MIT — Copyright 2026 David HARPUTOGLU. See [LICENSE](LICENSE).
- **Repository**: <https://github.com/davidharputoglu/goz>

---

## 🇫🇷 Français

### À propos de GÖZ

**GÖZ** signifie « l'œil » en turc. C'est une extension de vie privée pour Firefox et
les navigateurs Chromium. Elle affiche ce qu'un site web peut apprendre de votre
navigateur via JavaScript — l'**empreinte numérique** (*fingerprinting*) — et ce que
le serveur reçoit sans JavaScript. Elle répond aussi simplement à 13 questions
courantes et calcule une **empreinte globale SHA-256**. **Tout est analysé sur votre
appareil.**

Un site web peut lire par exemple :

- votre écran, votre système, votre navigateur, vos langues et votre fuseau horaire ;
- le dessin exact de votre carte graphique (Canvas, WebGL) ;
- le son que produit votre carte son (AudioContext) ;
- les polices installées, les API disponibles et la vitesse approximative de votre processeur.

Chaque valeur n'est pas secrète. Mais **la combinaison** est souvent unique. Deux sites
qui reçoivent la même combinaison peuvent vous reconnaître sans cookie, même après un
redémarrage du navigateur. GÖZ rejoue ces lectures localement, les classe par niveau de
risque et calcule votre hash. Changez vos réglages ou vos extensions, et le hash change.

### Fonctionnalités (version 0.1.0)

- **❓ Réponses rapides (13 questions)** — oui / partiel / non, en langage simple, pour des questions comme « Est-ce qu'un site peut lire mon adresse IP ? » ou « Les sites connaissent-ils mes polices ? ».
- **Analyse de l'empreinte — 12 sections** — Général (navigator), Écran, Préférences et fuseau horaire, Canvas, WebGL, Audio, Polices, DOM et stockage, API appareils, Navigation et timing, WebRTC et Client Hints, Cohérence (anti-falsification).
- **Empreinte globale SHA-256** — un seul hash pour toutes les valeurs collectées (`crypto.subtle`).
- **Niveaux de risque** — 1 à 3 points ● (vert, jaune, orange, rouge) pour chaque donnée.
- **🌐 Panneau réseau « Ce que le serveur voit »** — IP publique, en-têtes réellement envoyés, requêtes observées, requêtes avec cookies, domaines tiers appelés par la page, et une **ville approximative en option** (case à cocher, décochée par défaut).
- **⚖️ Estimation locale d'unicité (entropie)** — en bits, avec plus de poids pour les valeurs rares que pour les valeurs courantes.
- **🛡️ Cohérence, WebRTC et Client Hints** — repère les incohérences simples (webdriver, headless, UA/plateforme, tactile, langues, CPU/RAM), les candidats WebRTC locaux et la fuite d'IP locale, les Client Hints (`userAgentData`, `Sec-CH-UA`), l'état des permissions.
- **🔗 Sites de test externes** — liens cliquables (nouvel onglet) pour ce que GÖZ ne voit pas seul : BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique, CreepJS, DNS Leak Test, Wireshark.
- **📤 Exports** — JSON complet dans le presse-papiers, fichier CSV `fingerprint.csv`, et un rapport `.txt` pour la page actuelle (date, hôte, IP publique, ville si la case est cochée, requêtes et cookies, en-têtes envoyés, domaines tiers avec leurs nombres, hash global et entropie).
- **🌍 Langues** — anglais (par défaut), français, turc. Automatique selon la langue du navigateur, ou choix manuel mémorisé.
- **⚙️ Page d'options** — langue et case ville par IP, enregistrées automatiquement.
- **Crédits** — David HARPUTOGLU, avec l'aide d'une IA ; licence MIT.

### Installation

GÖZ n'est **pas encore publié** sur addons.mozilla.org (AMO) ni sur le Chrome Web
Store. Installez-le depuis ce dépôt en deux étapes.

#### Étape 1 — Récupérer les fichiers et construire les paquets

Il faut `git`, `bash` et `zip` (Linux, macOS, ou WSL sous Windows). Ouvrez un terminal
dans le dossier où vous voulez le projet, puis lancez :

```bash
git clone https://github.com/davidharputoglu/goz.git
cd goz
./scripts/build.sh
```

Le script crée :

| Chemin | Ce que c'est |
|---|---|
| `dist/firefox/` | Dossier pour Firefox (Manifest V2) |
| `dist/goz-0.1.0-firefox.xpi` | Paquet Firefox à signer sur AMO |
| `dist/chrome/` | Dossier pour Chrome, Edge, Brave, Opera et Vivaldi (Manifest V3) |
| `dist/goz-0.1.0-chrome.zip` | Paquet Chromium pour le Chrome Web Store |

> Pas de `git` ? Sur GitHub, cliquez sur **Code → Download ZIP**, décompressez
> l'archive, puis lancez `./scripts/build.sh` dans le dossier (sous Windows, utilisez
> WSL ou Git Bash).
>
> `dist/` n'est pas enregistré dans git : le script de construction le recrée à chaque fois.

#### Étape 2 — Charger GÖZ dans votre navigateur

##### 🦊 Firefox (140 et plus, ordinateur)

GÖZ utilise `goz/manifest.json` (Manifest V2). Deux méthodes existent.

**Méthode A — module temporaire (rapide, retiré à la fermeture de Firefox)**

1. Ouvrez Firefox et tapez `about:debugging#/runtime/this-firefox` dans la barre d'adresse. Appuyez sur Entrée.
2. Cliquez sur **« Charger un module temporaire… »**.
3. Sélectionnez le fichier `goz/manifest.json` (ou `dist/firefox/manifest.json`).
4. GÖZ apparaît dans la liste avec l'icône 👁. Cliquez sur l'icône puzzle (Extensions) dans la barre d'outils et épinglez **👁 GÖZ**.

**Méthode B — XPI signé (reste après un redémarrage)**

1. Créez un compte développeur gratuit sur [addons.mozilla.org/developers](https://addons.mozilla.org/developers/).
2. Cliquez sur **« Soumettre un module »**, puis choisissez **« Pour compte personnel »** (non listé).
3. Téléversez `dist/goz-0.1.0-firefox.xpi`.
4. Attendez la signature par Mozilla, puis téléchargez le `.xpi` signé.
5. Dans Firefox, ouvrez `about:addons`, cliquez sur la roue dentée ⚙️ → **« Installer un module depuis un fichier… »**, choisissez le `.xpi` signé, puis cliquez sur **« Ajouter »**.

> Développeurs : `npx --yes web-ext run --source-dir dist/firefox` lance un Firefox de
> test avec GÖZ déjà chargé.

##### 🤖 Firefox pour Android (142 et plus)

GÖZ fonctionne sur Firefox pour Android 142 et plus. Le manifeste déclare
`browser_specific_settings.gecko_android` (version minimale `142.0`), et la popup
s'adapte à l'écran du téléphone : sur Android, elle s'ouvre en plein écran depuis le
menu du navigateur.

1. Installez GÖZ depuis addons.mozilla.org (listé ou non listé) dans Firefox pour
   Android : ouvrez la page du module sur le téléphone et touchez **« Ajouter à
   Firefox »**. Téléversez `dist/goz-0.1.0-firefox.xpi` sur AMO.
2. Dans Firefox pour Android, ouvrez le menu ⋮ → **Extensions** → **GÖZ**.
3. La popup s'ouvre par-dessus la page et lance l'analyse. Le bouton
   **⬇ Rapport (.txt)** enregistre le fichier dans le dossier Téléchargements du
   téléphone.

> Développeurs : `npx --yes web-ext run --source-dir dist/firefox --target firefox-android`
> lance GÖZ sur un téléphone Android connecté (débogage USB activé).

##### 🟠 Chrome (et Chromium)

GÖZ utilise le dossier Manifest V3 `dist/chrome/` (son `manifest.json` est celui de Chrome).

1. Ouvrez `chrome://extensions` dans la barre d'adresse.
2. Activez le **Mode développeur** (interrupteur sur la page Extensions).
3. Cliquez sur **Charger l'extension non empaquetée**.
4. Choisissez le dossier `dist/chrome/` — celui qui contient directement `manifest.json`. Ne choisissez pas le dossier parent.
5. GÖZ apparaît dans la liste. Cliquez sur l'icône puzzle (Extensions) dans la barre d'outils et épinglez **👁 GÖZ**.
6. Certains lancements de Chrome affichent « Désactiver les extensions en mode développeur » : cliquez sur ✕ ou **Annuler** pour garder GÖZ. Ne cliquez jamais sur « Désactiver ».

##### 🟦 Edge (Microsoft Edge)

1. Tapez `edge://extensions` dans la barre d'adresse.
2. Activez le **Mode développeur** (interrupteur sur la page Extensions).
3. Cliquez sur **Charger l'extension non empaquetée**.
4. Choisissez le dossier `dist/chrome/`.
5. Dans la barre d'outils, cliquez sur l'icône Extensions (puzzle), trouvez GÖZ, puis cliquez sur l'icône œil → **Afficher dans la barre d'outils**.

##### 🦁 Brave

1. Tapez `brave://extensions` dans la barre d'adresse.
2. Activez le **Mode développeur** (interrupteur sur la page Extensions).
3. Cliquez sur **Charger l'extension non empaquetée**.
4. Choisissez le dossier `dist/chrome/`.
5. Cliquez sur l'icône puzzle dans la barre d'outils, puis épinglez **👁 GÖZ**.

##### 🔴 Opera

1. Tapez `opera://extensions` dans la barre d'adresse (ou menu → Extensions).
2. Activez le **Mode développeur**.
3. Cliquez sur **Charger l'extension non empaquetée**.
4. Choisissez le dossier `dist/chrome/`.
5. Épinglez **👁 GÖZ** depuis le menu Extensions (icône puzzle).

##### 🟣 Vivaldi

1. Tapez `vivaldi://extensions` dans la barre d'adresse.
2. Activez le **Mode développeur** (interrupteur sur la page Extensions).
3. Cliquez sur **Charger l'extension non empaquetée**.
4. Choisissez le dossier `dist/chrome/`.
5. Épinglez **👁 GÖZ** depuis le menu Extensions (icône puzzle).

##### 🧭 Safari (macOS) — pas encore disponible

Safari ne peut pas charger directement les paquets Firefox ou Chrome. Une conversion avec Xcode sur un Mac est nécessaire :

1. Dans le Terminal, lancez `xcrun safari-web-extension-converter dist/chrome`.
2. Ouvrez le projet Xcode généré, choisissez votre équipe de développement, puis compilez et lancez-le.
3. Dans Safari : **Réglages → Avancées → Afficher les fonctionnalités pour les développeurs web**. Puis ouvrez **Safari → Réglages → Développement** et activez l'extension GÖZ.
4. La distribution demande un compte Apple Developer. Cette étape n'est pas automatisée dans ce dépôt.

##### Mettre à jour après une modification du code

- **Module temporaire Firefox** : cliquez sur **Recharger** dans `about:debugging`.
- **Chrome, Edge, Brave, Opera, Vivaldi** : sur la page Extensions, cliquez sur le bouton **Actualiser** (flèche circulaire) de la carte GÖZ, puis rouvrez la popup.
- Après un changement de traduction ou de manifeste : relancez `./scripts/build.sh` et refaites l'étape de chargement.

### Utilisation

1. Cliquez sur **👁 GÖZ** dans la barre d'outils. L'analyse démarre seule ; la ligne d'état affiche « Analyse terminée — N donnée(s) très discriminante(s) détectée(s) ».
2. Blocs du haut : le **hash global de l'empreinte**, l'**estimation locale d'unicité** et le bloc **13 questions** (❓ Est-ce que les sites le savent ?).
3. Boutons : **↻ Réanalyser**, **📋 Copier (JSON)**, **⬇ Export CSV**, **⬇ Rapport .txt**, **⚙️ Réglages**.
   Le bouton **⬇ Rapport .txt** télécharge un seul fichier texte, celui de la page actuelle (`<hôte>-rapport.txt`, ou `<hôte>-tableau.txt` pour la présentation tableau) : date du rapport, hôte, première et dernière visite, IP publique, ville approximative (uniquement si la case est cochée), requêtes observées et requêtes avec cookies, en-têtes envoyés, domaines tiers avec leurs nombres, hash global et entropie. Le nom du fichier contient `rapport` ou `tableau` dans la langue de l'interface (`report`/`table` en anglais, `rapor`/`tablo` en turc). À côté du bouton, deux menus permettent de choisir à chaque export la longueur (**Court**, **Moyen**, **Long**) et la présentation (**Rapport rédigé** ou **Tableau**) ; le choix n'est pas mémorisé. Court donne l'essentiel ; Moyen ajoute les visites, les en-têtes et les domaines tiers ; Long ajoute les 13 réponses et les principales valeurs d'empreinte. Le rapport est écrit dans la langue de l'interface (langue du navigateur par défaut : anglais, français ou turc).
4. **🌐 Ce que le serveur voit** (panneau réseau) :
   - adresse IP publique ;
   - ville approximative — affichée seulement si la case est cochée ; sinon la ligne indique « désactivé » ;
   - page analysée, requêtes observées, requêtes avec cookies ;
   - en-têtes réellement envoyés (`User-Agent`, `Accept`, `Accept-Language`, `Cookie`, `Sec-CH-UA`, …) ;
   - domaines tiers appelés par la page, avec leur nombre d'appels ;
   - boutons **↻ Actualiser le réseau** et **🗑 Effacer l'historique observé** ;
   - case **« Rechercher ma ville approximative via ipwho.is (service externe — envoie mon adresse IP à ipwho.is) »** — **décochée par défaut**.
5. **🔗 Ce que GÖZ ne voit pas : sites de test externes** — liens cliquables qui s'ouvrent dans un nouvel onglet ; chaque lien dit ce qu'il teste. Ils ne sont contactés que si vous cliquez dessus.
6. **Les 12 sections de collecte** — chaque ligne affiche un libellé, une valeur et des points de risque (● vert → rouge).
7. Pied de page **ℹ️ À propos et limites** — rappel du fonctionnement, des limites et de la liste des services externes.
8. **Menu de langue** (en haut à droite) : Automatique (navigateur), English, Français, Türkçe. Le choix est stocké dans `gozLang`.
9. **Page d'options** : changez la langue et la case ville ; chaque changement est enregistré automatiquement. Ouvrez-la avec **⚙️ Réglages** dans la popup, ou depuis le menu de l'extension du navigateur (**Options / Réglages**).

### Vie privée : ce qui sort de votre navigateur

- **L'analyse reste sur votre appareil.** Aucun compte, aucun serveur GÖZ, aucune analyse d'audience, aucune télémétrie.
- **Panneau réseau** : contacte `api.ipify.org` (IP publique seule) et `httpbin.org/header` (les en-têtes réellement envoyés). La recherche de ville via `ipwho.is` a lieu **uniquement** si vous cochez la case dans le panneau réseau ou dans la page d'options **et acceptez la demande de partage de la localisation** (consentement intégré à Firefox) : votre adresse IP est alors envoyée à `ipwho.is`. Sans cet accord, `ipwho.is` n'est jamais contacté. Ces requêtes révèlent votre adresse IP à ces services, comme n'importe quel site que vous visitez.
- **Sites de test externes** : contactés seulement quand vous cliquez sur leur lien.
- **Stockage** : `storage.local` garde votre langue (`gozLang`) et la case ville (`gozGeoEnabled`). `storage.session` garde l'état réseau de la session. Aucun historique de navigation n'est stocké.
- **Déclaration de collecte de données Firefox** : le manifeste déclare `data_collection_permissions` avec `required: ["none"]` et `optional: ["locationInfo"]`. GÖZ ne collecte aucune donnée personnelle pour le développeur et ne transmet aucun résultat d'analyse. La ville n'est demandée à `ipwho.is` qu'après votre accord au partage de la localisation (`permissions.request`). Si vous retirez cette autorisation dans `about:addons`, la case est décochée et `ipwho.is` n'est plus contacté.
- **Désinstallation** : retirer l'extension supprime ces données locales.

### Limites honnêtes

- **Pas d'empreinte TLS/JA3 ni de test de fuite DNS** : une extension ne peut pas lire la poignée de main TLS ni les requêtes DNS. Ces tests demandent un serveur ; la popup donne des liens vers des sites externes pour les faire.
- **Ville approximative par IP** : donnée en option du service externe `ipwho.is` ; c'est une ville, pas une position GPS.
- **L'entropie est une estimation locale** : somme pondérée du pouvoir de discrimination, pas une comparaison avec une vraie base de visiteurs. Pour un vrai score d'unicité, utilisez Cover Your Tracks ou AmIUnique.
- **Pas de latence réseau ni de mesure fine du serveur.**
- **Pas de déductions côté serveur** : GÖZ ne montre pas les croisements que fait un serveur entre votre IP, votre User-Agent et vos requêtes.
- **WebRTC sans STUN** : montre les candidats locaux (adresse locale ou nom mDNS) ; ne teste pas les fuites via STUN.
- **Cohérence heuristique** : repère les incohérences simples (webdriver, headless, UA/plateforme, tactile, langues, CPU/RAM) ; ne prouve pas qu'un Canvas est falsifié.
- **Panneau réseau** : couvre les domaines tiers de la page active ; ne montre pas les cookies tiers dans le détail.
- **Observateur, pas bloqueur** : GÖZ montre ; il ne bloque pas les traqueurs et ne modifie pas votre empreinte.

Pour compléter : Cover Your Tracks (EFF), BrowserLeaks, uBlock Origin, Canvas Blocker.

### FAQ rapide

**GÖZ envoie-t-il mes données quelque part ?**
Non. L'analyse et les résultats restent dans la popup. Le panneau réseau contacte `api.ipify.org` (IP seule) et `httpbin.org/header` (en-têtes). `ipwho.is` (ville) n'est appelé que si vous cochez la case ville et acceptez le partage de la localisation. Les sites de test externes ne s'ouvrent que si vous cliquez dessus. Il n'y a pas de serveur GÖZ.

**Pourquoi JavaScript ne voit-il pas mon adresse IP ?**
Le script d'une page n'a pas accès à l'IP source de la connexion ; c'est le serveur qui la voit. GÖZ l'affiche dans le panneau réseau, pas dans l'analyse JavaScript.

**Puis-je charger `goz/` directement dans Chrome ?**
Non. Chrome attend un `manifest.json` Manifest V3 : choisissez `dist/chrome/` après avoir lancé `./scripts/build.sh`. Firefox charge `goz/manifest.json` (Manifest V2) directement.

**Le hash change-t-il à chaque analyse ?**
Non. Le hash est stable tant que vos données ne changent pas. Il change quand vous modifiez vos réglages, extensions, polices, écran ou préférences de langue.

**Comment la langue de l'extension est-elle choisie ?**
Par défaut (« Automatique »), GÖZ suit la langue d'interface du navigateur : français → français, turc → turc, sinon anglais. Vous pouvez forcer English, Français ou Türkçe dans le menu de la popup ou dans la page d'options. Le choix est mémorisé.

**L'extension marche-t-elle sur tous les navigateurs ?**
Elle est prête pour Firefox 140+ sur ordinateur, Firefox pour Android 142+ et les navigateurs Chromium (Chrome, Edge, Brave, Opera, Vivaldi). Safari demande une conversion avec Xcode sur macOS (non automatisée ici).

### Auteur et crédits

- **Nom** : GÖZ est le mot turc pour « œil ».
- **Auteur** : David HARPUTOGLU — <kasparof57@gmail.com>
- **Réalisé avec l'aide d'une IA.**
- **Licence** : MIT — Copyright 2026 David HARPUTOGLU. Voir [LICENSE](LICENSE).
- **Dépôt** : <https://github.com/davidharputoglu/goz>

---

## 🇹🇷 Türkçe

### GÖZ hakkında

**GÖZ**, Firefox ve Chromium tarayıcıları için bir gizlilik uzantısıdır. Bir web
sitesinin JavaScript ile tarayıcınız hakkında neler öğrenebileceğini — **dijital parmak
izini** (*fingerprinting*) — ve sunucunun JavaScript olmadan neler aldığını gösterir.
Ayrıca 13 yaygın soruya sade yanıtlar verir ve tek bir **genel SHA-256 parmak izi**
hesaplar. **Her şey cihazınızda analiz edilir.**

Örneğin bir web sitesi şunları okuyabilir:

- ekranınız, işletim sisteminiz, tarayıcınız, dilleriniz ve saat diliminiz;
- ekran kartınızın çizdikleri (Canvas, WebGL);
- ses kartınızın ürettiği ses (AudioContext);
- yüklü yazı tipleriniz, kullanılabilir cihaz API'leri ve yaklaşık işlemci hızınız.

Tek bir değer gizli değildir. Ancak **bunların birleşimi** çoğu zaman benzersizdir. Aynı
birleşimi gören iki site, tarayıcı yeniden başlatılsa bile sizi çerez olmadan
tanıyabilir. GÖZ bu okumaları yerel olarak tekrarlar, risk düzeyine göre sınıflandırır ve
özetinizi hesaplar. Ayarlarınızı veya uzantılarınızı değiştirdiğinizde özet de değişir.

### Özellikler (sürüm 0.1.0)

- **❓ Hızlı yanıtlar (13 soru)** — “Bir web sitesi IP adresimi okuyabilir mi?” veya “Siteler yazı tiplerimi biliyor mu?” gibi sorulara sade bir dille evet / kısmen / hayır.
- **Parmak izi taraması — 12 bölüm** — Genel (navigator), Ekran, Tercihler ve saat dilimi, Canvas, WebGL, Ses, Yazı tipleri, DOM ve depolama, Cihaz API'leri, Gezinme ve zamanlama, WebRTC ve Client Hints, Tutarlılık (sahteciliğe karşı).
- **Genel SHA-256 parmak izi** — toplanan tüm değerler için tek özet (`crypto.subtle`).
- **Risk düzeyleri** — her değer için 1 ila 3 nokta ● (yeşil, sarı, turuncu, kırmızı).
- **🌐 “Sunucunun gördükleri” ağ paneli** — genel IP, gerçekten gönderilen başlıklar, gözlenen istekler, çerezli istekler, sayfanın çağırdığı üçüncü taraf alan adları ve **isteğe bağlı yaklaşık şehir** (onay kutusu, varsayılan olarak kapalı).
- **⚖️ Yerel benzersizlik tahmini (entropi)** — bit cinsinden; nadir değerler yaygın değerlerden daha fazla ağırlık taşır.
- **🛡️ Tutarlılık, WebRTC ve Client Hints** — basit tutarsızlıkları bulur (webdriver, headless, UA/platform, dokunma, diller, CPU/RAM); yerel WebRTC adayları ve yerel IP sızıntısı; Client Hints (`userAgentData`, `Sec-CH-UA`); izin durumları.
- **🔗 Harici test siteleri** — GÖZ'ün tek başına göremedikleri için tıklanabilir bağlantılar (yeni sekme): BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique, CreepJS, DNS Leak Test, Wireshark.
- **📤 Dışa aktarma** — panoya tam JSON, `fingerprint.csv` CSV dosyası ve yalnızca geçerli sayfa için bir `.txt` raporu (tarih, ana makine, genel IP, kutu işaretliyse şehir, istekler ve çerezler, gönderilen başlıklar, üçüncü taraf alan adları ve sayıları, genel özet ve entropi).
- **🌍 Diller** — İngilizce (varsayılan), Fransızca, Türkçe. Tarayıcı diline göre otomatik ya da hatırlanan elle seçim.
- **⚙️ Ayarlar sayfası** — dil ve IP-şehir onay kutusu, otomatik kaydedilir.
- **Emeği geçenler** — David HARPUTOGLU, yapay zekâ desteğiyle; MIT lisansı.

### Kurulum

GÖZ henüz addons.mozilla.org (AMO) veya Chrome Web Store'da **yayınlanmadı**. Bu
depodan iki adımda yükleyin.

#### 1. Adım — Dosyaları alın ve paketleri oluşturun

`git`, `bash` ve `zip` gerekir (Linux, macOS veya Windows'ta WSL). Projeyi istediğiniz
klasörde bir terminal açın ve şunu çalıştırın:

```bash
git clone https://github.com/davidharputoglu/goz.git
cd goz
./scripts/build.sh
```

Betik şunları oluşturur:

| Yol | Nedir |
|---|---|
| `dist/firefox/` | Firefox için klasör (Manifest V2) |
| `dist/goz-0.1.0-firefox.xpi` | AMO'da imzalanacak Firefox paketi |
| `dist/chrome/` | Chrome, Edge, Brave, Opera ve Vivaldi için klasör (Manifest V3) |
| `dist/goz-0.1.0-chrome.zip` | Chrome Web Store için Chromium paketi |

> `git` yok mu? GitHub'da **Code → Download ZIP** düğmesine tıklayın, arşivi açın ve
> klasörün içinde `./scripts/build.sh` komutunu çalıştırın (Windows'ta WSL veya Git Bash kullanın).
>
> `dist/` git'te saklanmaz: derleme betiği onu her seferinde yeniden oluşturur.

#### 2. Adım — GÖZ'ü tarayıcınıza yükleyin

##### 🦊 Firefox (140 ve üzeri, bilgisayar)

GÖZ `goz/manifest.json` (Manifest V2) dosyasını kullanır. İki yöntem vardır.

**Yöntem A — geçici eklenti (hızlı, Firefox kapanınca kaldırılır)**

1. Firefox'u açın, adres çubuğuna `about:debugging#/runtime/this-firefox` yazıp Enter'a basın.
2. **“Load Temporary Add-on…”** düğmesine tıklayın.
3. `goz/manifest.json` (veya `dist/firefox/manifest.json`) dosyasını seçin.
4. GÖZ listede 👁 simgesiyle görünür. Araç çubuğundaki yapboz simgesine (Uzantılar) tıklayıp **👁 GÖZ**'ü sabitleyin.

**Yöntem B — imzalı XPI (yeniden başlatmada kalır)**

1. [addons.mozilla.org/developers](https://addons.mozilla.org/developers/) adresinde ücretsiz geliştirici hesabı açın.
2. **“Submit a New Add-on”** düğmesine tıklayın, ardından **“On your own”** (listelenmeyen, kişisel kullanım) seçeneğini seçin.
3. `dist/goz-0.1.0-firefox.xpi` dosyasını yükleyin.
4. Mozilla dosyayı imzalayana kadar bekleyin, sonra imzalı `.xpi` dosyasını indirin.
5. Firefox'ta `about:addons` sayfasını açın, dişli simgesi ⚙️ → **“Install Add-on From File…”** seçeneğine tıklayın, imzalı `.xpi` dosyasını seçin ve **“Add”** düğmesine tıklayın.

> Geliştiriciler için: `npx --yes web-ext run --source-dir dist/firefox` komutu GÖZ
> yüklü bir test Firefox'u başlatır.

##### 🤖 Android için Firefox (142 ve üzeri)

GÖZ, Firefox for Android 142 ve üzeri sürümlerde çalışır. Manifest
`browser_specific_settings.gecko_android` anahtarını (en düşük sürüm `142.0`) bildirir
ve açılır pencere telefon ekranına uyar: Android'de tarayıcı menüsünden tam ekran
açılır.

1. GÖZ'ü Firefox for Android'de addons.mozilla.org üzerinden (listelenmiş ya da
   listelenmemiş) kurun: telefonunuzda eklenti sayfasını açıp **“Add to Firefox”**
   düğmesine dokunun. AMO'ya `dist/goz-0.1.0-firefox.xpi` dosyasını yükleyin.
2. Firefox for Android'de ⋮ menüsü → **Extensions** (Uzantılar) → **GÖZ** yolunu izleyin.
3. Açılır pencere sayfanın üzerinde açılır ve taramayı başlatır.
   **⬇ Rapor (.txt)** düğmesi dosyayı telefonun İndirilenler klasörüne kaydeder.

> Geliştiriciler için: `npx --yes web-ext run --source-dir dist/firefox --target firefox-android`
> komutu GÖZ'ü bağlı bir Android telefonda çalıştırır (USB hata ayıklama açık olmalı).

##### 🟠 Chrome (ve Chromium)

GÖZ `dist/chrome/` Manifest V3 klasörünü kullanır (`manifest.json` dosyası Chrome içindir).

1. Adres çubuğuna `chrome://extensions` yazın.
2. **Geliştirici modu** (*Developer mode*) anahtarını açın.
3. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayın.
4. `dist/chrome/` klasörünü seçin — doğrudan `manifest.json` dosyasını içeren klasör. Üst klasörü seçmeyin.
5. GÖZ listede görünür. Araç çubuğundaki yapboz simgesine (Uzantılar) tıklayıp **👁 GÖZ**'ü sabitleyin.
6. Chrome bazı açılışlarda “Disable developer mode extensions” uyarısı gösterir: GÖZ'ü korumak için ✕ veya **Cancel** seçeneğine tıklayın. Asla “Disable” seçeneğine tıklamayın.

##### 🟦 Edge (Microsoft Edge)

1. Adres çubuğuna `edge://extensions` yazın.
2. **Geliştirici modu** (*Developer mode*) anahtarını açın.
3. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayın.
4. `dist/chrome/` klasörünü seçin.
5. Araç çubuğunda Uzantılar simgesine (yapboz) tıklayın, GÖZ'ü bulun, göz simgesine tıklayıp **Show in toolbar** (araç çubuğunda göster) seçeneğini seçin.

##### 🦁 Brave

1. Adres çubuğuna `brave://extensions` yazın.
2. **Geliştirici modu** (*Developer mode*) anahtarını açın.
3. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayın.
4. `dist/chrome/` klasörünü seçin.
5. Araç çubuğundaki yapboz simgesine tıklayıp **👁 GÖZ**'ü sabitleyin (*Pin*).

##### 🔴 Opera

1. Adres çubuğuna `opera://extensions` yazın (veya menü → Extensions).
2. **Geliştirici modu** (*Developer mode*) anahtarını açın.
3. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayın.
4. `dist/chrome/` klasörünü seçin.
5. **👁 GÖZ**'ü Uzantılar menüsünden (yapboz simgesi) sabitleyin.

##### 🟣 Vivaldi

1. Adres çubuğuna `vivaldi://extensions` yazın.
2. **Geliştirici modu** (*Developer mode*) anahtarını açın.
3. **Paketlenmemiş öğe yükle** (*Load unpacked*) düğmesine tıklayın.
4. `dist/chrome/` klasörünü seçin.
5. **👁 GÖZ**'ü Uzantılar menüsünden (yapboz simgesi) sabitleyin.

##### 🧭 Safari (macOS) — henüz yok

Safari, Firefox veya Chrome paketlerini doğrudan yükleyemez. Mac'te Xcode ile dönüştürmek gerekir:

1. Terminal'de `xcrun safari-web-extension-converter dist/chrome` komutunu çalıştırın.
2. Oluşan Xcode projesini açın, geliştirici ekibinizi seçin, derleyip çalıştırın.
3. Safari'de **Ayarlar → Gelişmiş → Show features for web developers** seçeneğini açın. Sonra **Safari → Ayarlar → Geliştirici** bölümünü açıp GÖZ uzantısını etkinleştirin.
4. Dağıtım için Apple Developer hesabı gerekir. Bu adım bu depoda otomatikleştirilmedi.

##### Kod değişikliğinden sonra güncelleme

- **Firefox geçici eklentisi**: `about:debugging` sayfasında **Reload** (Yeniden yükle) düğmesine tıklayın.
- **Chrome, Edge, Brave, Opera, Vivaldi**: Uzantılar sayfasındaki GÖZ kartında **Reload** (dairesel ok) düğmesine tıklayın, sonra açılır pencereyi yeniden açın.
- Çevirileri veya manifesti değiştirdiyseniz: `./scripts/build.sh` komutunu yeniden çalıştırın ve yükleme adımını tekrarlayın.

### GÖZ nasıl kullanılır?

1. Araç çubuğunda **👁 GÖZ**'e tıklayın. Tarama kendiliğinden başlar; durum satırı “Analiz tamamlandı — N çok ayırt edici veri noktası bulundu.” yazar.
2. Üst bloklar: **genel parmak izi özeti**, **yerel entropi tahmini** ve **13 soruluk hızlı yanıtlar** bloğu (❓ Siteler bunları biliyor mu?).
3. Araç çubuğu düğmeleri: **↻ Yeniden analiz et**, **📋 Kopyala (JSON)**, **⬇ CSV indir**, **⬇ Rapor (.txt)**, **⚙️ Ayarlar**.
   **⬇ Rapor (.txt)** düğmesi yalnızca geçerli sayfa için tek bir metin dosyası indirir (`<ana makine>-rapor.txt`, tablo düzeni için `<ana makine>-tablo.txt`): rapor tarihi, ana makine, ilk ve son ziyaret, genel IP, yaklaşık şehir (yalnızca kutu işaretliyse), gözlenen istekler ve çerezli istekler, gönderilen başlıklar, üçüncü taraf alan adları ve sayıları, genel özet ve entropi. Dosya adı arayüz dilinde `rapor` veya `tablo` içerir (İngilizcede `report`/`table`, Fransızcada `rapport`/`tableau`). Düğmenin yanındaki iki menüden her dışa aktarmada uzunluğu (**Kısa**, **Orta**, **Uzun**) ve düzeni (**Yazılı rapor** veya **Tablo**) seçebilirsiniz; seçim kaydedilmez. Kısa yalnızca temel bilgileri verir; Orta ziyaretleri, başlıkları ve üçüncü taraf alan adlarını ekler; Uzun 13 yanıtı ve ana parmak izi değerlerini ekler. Rapor arayüz dilinde yazılır (varsayılan olarak tarayıcı dili: İngilizce, Fransızca veya Türkçe).
4. **🌐 Sunucunun gördükleri** (ağ paneli):
   - genel IP adresi;
   - yaklaşık şehir — yalnızca kutu işaretliyse gösterilir; değilse satır “kapalı” yazar;
   - analiz edilen sayfa, gözlenen istekler, çerezli istekler;
   - gerçekten gönderilen başlıklar (`User-Agent`, `Accept`, `Accept-Language`, `Cookie`, `Sec-CH-UA`, …);
   - sayfanın çağırdığı üçüncü taraf alan adları ve sayıları;
   - **↻ Ağı yenile** ve **🗑 Gözlenen geçmişi temizle** düğmeleri;
   - **“ipwho.is üzerinden yaklaşık şehrimi bul (harici servis — IP adresimi ipwho.is'e gönderir)”** onay kutusu — **varsayılan olarak kapalı**.
5. **🔗 GÖZ'ün göremedikleri: harici test siteleri** — yeni sekmede açılan tıklanabilir bağlantılar; her bağlantı neyi test ettiğini söyler. Yalnızca tıkladığınızda bağlanılır.
6. **12 toplama bölümü** — her satırda etiket, değer ve risk noktaları (● yeşilden kırmızıya).
7. Altbilgi **ℹ️ Hakkında ve sınırlar** — GÖZ'ün nasıl çalıştığı, sınırları ve harici servislerin listesi.
8. **Dil menüsü** (sağ üst): Otomatik (tarayıcı), English, Français, Türkçe. Seçim `gozLang` anahtarında saklanır.
9. **Ayarlar sayfası**: dili ve şehir onay kutusunu değiştirin; her değişiklik otomatik kaydedilir. Açılır penceredeki **⚙️ Ayarlar** düğmesiyle ya da tarayıcının uzantı menüsünden (**Options / Ayarlar**) açın.

### Gizlilik: tarayıcınızdan neler çıkar?

- **Analiz cihazınızda kalır.** Hesap yok, GÖZ sunucusu yok, analitik yok, telemetri yok.
- **Ağ paneli**: `api.ipify.org` (yalnızca genel IP) ve `httpbin.org/header` (gerçekten gönderilen başlıklar) adreslerine bağlanır. `ipwho.is` ile şehir araması **yalnızca** ağ panelindeki veya ayarlar sayfasındaki kutuyu işaretler **ve konum paylaşımı isteğini kabul ederseniz** (Firefox'un yerleşik izni) yapılır: IP adresiniz o zaman `ipwho.is`'e gönderilir. Bu izin olmadan `ipwho.is`'e hiç bağlanılmaz. Bu istekler, ziyaret ettiğiniz her site gibi IP adresinizi bu servislere gösterir.
- **Harici test siteleri** yalnızca bağlantılarına tıkladığınızda açılır.
- **Depolama**: `storage.local` dilinizi (`gozLang`) ve şehir onay kutusunu (`gozGeoEnabled`) saklar. `storage.session` oturumun ağ durumunu saklar. Gezinti geçmişi saklanmaz.
- **Firefox veri toplama bildirimi**: manifest `data_collection_permissions` anahtarını `required: ["none"]` ve `optional: ["locationInfo"]` ile bildirir. GÖZ geliştirici için hiçbir kişisel veri toplamaz ve hiçbir analiz sonucu göndermez. Şehir, `ipwho.is`'ten yalnızca konum paylaşımını kabul ettikten sonra istenir (`permissions.request`). Bu izni `about:addons` içinde kaldırırsanız onay kutusu temizlenir ve `ipwho.is`'e artık bağlanılmaz.
- **Kaldırma**: uzantıyı kaldırmak bu yerel verileri siler.

### Sınırlar (dürüstçe)

- **TLS/JA3 parmak izi ve DNS sızıntısı testi yok**: uzantılar TLS el sıkışmasını ve DNS sorgularını okuyamaz. Bu testler sunucu gerektirir; açılır pencere bunun için harici sitelere bağlantı verir.
- **IP'den yaklaşık şehir**: isteğe bağlı olarak `ipwho.is` harici servisinden gelen veri; bir şehirdir, GPS konumu değildir.
- **Entropi yerel bir tahmindir**: ayırt etme gücünün ağırlıklı toplamı; gerçek ziyaretçi veritabanıyla karşılaştırma değildir. Gerçek benzersizlik için Cover Your Tracks veya AmIUnique kullanın.
- **Ağ gecikmesi veya ince sunucu ölçümü yok.**
- **Sunucu tarafı çıkarımlar yok**: GÖZ, bir sunucunun IP'niz, User-Agent'ınız ve istekleriniz arasında kurduğu ilişkileri göstermez.
- **STUN'suz WebRTC**: yerel adayları gösterir (yerel adres veya mDNS adı); STUN sızıntılarını test etmez.
- **Sezgisel tutarlılık**: basit tutarsızlıkları bulur (webdriver, headless, UA/platform, dokunma, diller, CPU/RAM); bir Canvas'ın sahte olduğunu kanıtlamaz.
- **Ağ paneli**: etkin sayfanın üçüncü taraf alan adlarını kapsar; üçüncü taraf çerezlerini ayrıntılı göstermez.
- **Gözlemci, engelleyici değil**: GÖZ gösterir; izleyicileri engellemez ve parmak izinizi değiştirmez.

Daha fazlası için: Cover Your Tracks (EFF), BrowserLeaks, uBlock Origin, Canvas Blocker.

### Kısa SSS

**GÖZ verilerimi bir yere gönderiyor mu?**
Hayır. Analiz ve sonuçlar açılır pencerede kalır. Ağ paneli `api.ipify.org` (yalnızca IP) ve `httpbin.org/header` (başlıklar) adreslerine bağlanır. `ipwho.is` (şehir) yalnızca şehir onay kutusunu işaretler ve konum paylaşımını kabul ederseniz çağrılır. Harici test siteleri yalnızca tıkladığınızda açılır. GÖZ sunucusu yoktur.

**JavaScript neden IP adresimi göremiyor?**
Sayfa betiği bağlantının kaynak IP adresine erişemez; onu sunucu görür. GÖZ bunu JavaScript taramasında değil, ağ panelinde gösterir.

**`goz/` klasörünü doğrudan Chrome'a yükleyebilir miyim?**
Hayır. Chrome bir Manifest V3 `manifest.json` bekler: `./scripts/build.sh` komutundan sonra `dist/chrome/` klasörünü seçin. Firefox ise `goz/manifest.json` (Manifest V2) dosyasını doğrudan yükler.

**Özet her taramada değişir mi?**
Hayır. Verileriniz değişmediği sürece özet aynı kalır. Ayarlarınızı, uzantılarınızı, yazı tiplerinizi, ekranınızı veya dil tercihlerinizi değiştirdiğinizde değişir.

**Uzantının dili nasıl seçilir?**
Varsayılan olarak (“Otomatik”), GÖZ tarayıcının arayüz dilini izler: Fransızca → Fransızca, Türkçe → Türkçe, aksi halde İngilizce. Açılır penceredeki menüden veya Ayarlar sayfasından English, Français ya da Türkçe seçebilirsiniz. Seçim hatırlanır.

**Uzantı tüm tarayıcılarda çalışır mı?**
Firefox 140+ (bilgisayar), Firefox for Android 142+ ve Chromium tarayıcıları (Chrome, Edge, Brave, Opera, Vivaldi) için hazırdır. Safari, macOS'ta Xcode ile dönüştürme ister (burada otomatik değildir).

### Hakkında ve emeği geçenler

- **Ad**: GÖZ, Türkçede “göz” demektir.
- **Geliştirici**: David HARPUTOGLU — <kasparof57@gmail.com>
- **Yapay zekâ desteğiyle yapıldı.**
- **Lisans**: MIT — Telif hakkı 2026 David HARPUTOGLU. Bkz. [LICENSE](LICENSE).
- **Depo**: <https://github.com/davidharputoglu/goz>

---

## 📝 Changelog (français)

### Non publié (après v0.1) — analyse locale avancée, icône et multi-navigateurs
- Compatibilité Firefox pour Android : `browser_specific_settings.gecko_android` (`strict_min_version` 142.0) ; popup adaptée aux petits écrans (`max-width: 100%`, marges réduites, balise `viewport` sur la popup et la page d'options) ; README mis à jour (encadré Android dans les trois langues).
- Consentement « locationInfo » pour la ville via ipwho.is : `data_collection_permissions.optional = ["locationInfo"]` dans le manifeste ; la case demande l'accord avec `permissions.request({ data_collection: ["locationInfo"] })` dans la popup et la page d'options ; `ipwho.is` n'est contacté que si l'accord est donné (contrôlé aussi au démarrage et dans le fond) ; si l'accord est retiré dans about:addons, la case est décochée et la ville oubliée ; README (3 langues) et messages mis à jour.
- Déclaration de collecte de données pour addons.mozilla.org : `browser_specific_settings.gecko.data_collection_permissions` avec `required: ["none"]` et `optional: ["locationInfo"]` (aucune donnée requise ; localisation seulement si l'utilisateur accepte) ; version minimale Firefox portée à 140.0 (ordinateur) et 142.0 (Android), seules versions qui gèrent cette déclaration.
- Export « Rapport .txt » : bouton « ⬇ Rapport .txt » dans la popup ; un seul fichier texte, celui de la page actuelle (`<hôte>-rapport.txt` ou `<hôte>-tableau.txt`, libellé localisé : `report`/`table`, `rapport`/`tableau`, `rapor`/`tablo`) avec la date du rapport, la première et la dernière visite, l'hôte, l'IP publique, la ville approximative (uniquement si la case est cochée), les requêtes observées et les requêtes avec cookies, les en-têtes envoyés, les domaines tiers avec leurs nombres, le hash global et l'entropie. Choix par l'utilisateur au moment de l'export (non mémorisé) : longueur (court, moyen, long) et présentation (rapport rédigé ou tableau), dans la langue de l'interface (langue du navigateur par défaut). Nouvelle collecte `sites` dans le background (message `getSiteReports`, filtré sur l'hôte de l'onglet actif) et fichier `goz/report.js`.
- Correction du hash global : il reste identique entre deux scans et quand on change la langue de GÖZ (clés stables, valeurs traduites canoniques via `tv()`, exclusion des valeurs volatiles : temps de mesure et noms mDNS WebRTC).
- WebRTC : les noms mDNS `.local` sont reconnus comme adresses masquées (plus de fausse alerte de fuite d'IP locale).
- README trilingue (🇬🇧 anglais, 🇫🇷 français, 🇹🇷 turc) : présentation, fonctionnalités, installation détaillée pour Firefox, Chrome, Edge, Brave, Opera, Vivaldi et Safari, utilisation, vie privée, limites, FAQ et « À propos / About / Hakkında » dans les trois langues.
- Page d'options (`options.html`, `options.js`, `options.css`) en anglais, français et turc : langue de l'interface et case « ville approximative par IP » ; bouton « ⚙️ Réglages » dans la popup (`runtime.openOptionsPage()`) et `options_ui` dans les deux manifestes.
- Bloc « 🔗 Ce que GÖZ ne voit pas : sites de test externes » dans la popup : liens cliquables vers BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique, CreepJS, DNS Leak Test et Wireshark.
- Ville approximative par IP en option : case à cocher dans le panneau réseau (décochée par défaut, choix mémorisé dans `storage.local`, clé `gozGeoEnabled`) ; le service `ipwho.is` n'est contacté que si la case est cochée ; message « À propos » mis à jour.
- Estimation locale d'unicité améliorée : les valeurs rares comptent plus que les valeurs courantes (table locale de rareté).
- Cohérence anti-falsification : `navigator.webdriver`, indice headless, UA / plateforme, tactile / mobile, langues, CPU / RAM.
- WebRTC : candidats locaux (sans STUN) et détection de fuite d'IP locale ; Client Hints (`userAgentData`, en-têtes `Sec-CH-UA`) ; état des permissions géolocalisation, caméra, microphone.
- Estimation locale d'unicité (entropie en bits, niveau faible → très élevé), affichée sous le hash SHA-256.
- Nouvelle icône : œil orange sur fond sombre, en 48, 96 et 128 px (`scripts/make_icons.py`).
- Choix manuel de la langue dans la popup : Automatique (navigateur), English, Français, Türkçe ; préférence mémorisée (`storage.local`, clé `gozLang`).
- Compatibilité Chromium : `manifest.chrome.json` (MV3, `action`, `service_worker`, `host_permissions`), alias `api`, état réseau dans `storage.session`.
- `scripts/build.sh` construit `dist/goz-0.1.0-firefox.xpi`, `dist/goz-0.1.0-chrome.zip`, `dist/firefox/` et `dist/chrome/`.
- Interface en 3 langues : anglais (langue par défaut), français, turc ; chargées par `i18n.js` (`_locales/en`, `_locales/fr`, `_locales/tr`).
- Manifeste localisé (`default_locale: "en"`, nom, description et titre de l'action traduits).
- Crédits auteur dans le manifeste, la popup et le README : David HARPUTOGLU <kasparof57@gmail.com>, avec l'aide d'une IA.

### v0.1 — première version (Firefox)
- Panneau d'empreinte numérique en 10 sections : général (navigator), écran, préférences et fuseau horaire, Canvas, WebGL, Audio, polices, DOM et stockage, APIs appareils, navigation et timing.
- Bloc QA « ❓ Est-ce que les sites le savent ? » : 13 questions avec verdicts OUI / PARTIEL / NON.
- Panneau réseau « 🌐 Ce que le serveur voit » : IP publique, en-têtes HTTP envoyés, requêtes avec cookies, domaines tiers appelés depuis la page.
- Empreinte globale SHA-256 et niveaux de risque par donnée.
- Exports JSON (presse-papiers) et CSV (`fingerprint.csv`).
- Badge `v0.1` dans la popup, manifeste en version `0.1.0`.
