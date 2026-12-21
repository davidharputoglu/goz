# 👁 GÖZ — extension vie privée (Firefox, Chrome, Edge, Brave, Opera)

> **GÖZ** signifie « l'œil » en turc : voyez enfin ce que les sites web voient de vous.

**Version 0.1** · Firefox + Chrome, Edge, Brave, Opera, Vivaldi · 100 % local · Licence MIT
**Langues** : anglais (par défaut), français, turc — automatiques selon le navigateur, ou choix manuel dans la popup

GÖZ est une extension de navigateur qui affiche **tout ce qu'un site web peut lire de
votre navigateur** via JavaScript (le « fingerprinting » ou empreinte numérique), puis
calcule une **empreinte globale SHA-256**.

- **Firefox** : Firefox 78+ (Manifest V2, API WebExtensions).
- **Chrome, Edge, Brave, Opera, Vivaldi** : même code avec le manifeste Manifest V3
  (`goz/manifest.chrome.json`). Safari demande une conversion avec Xcode sur macOS.
- **Langue** : un menu dans la popup permet de choisir Automatique (langue du
  navigateur), English, Français ou Türkçe. Le choix est mémorisé.
- **100 % local** : l'analyse tourne dans la popup. Aucune donnée n'est envoyée à un serveur GÖZ.
  Le panneau réseau interroge `api.ipify.org` (IP publique seule) et `httpbin.org/header`
  (en-têtes réellement envoyés). La ville approximative via `ipwho.is` est une option : elle
  n'est activée que si vous cochez la case dans le panneau réseau (décochée par défaut).
  Les sites de test externes listés dans la popup ne sont contactés que si vous cliquez dessus.
- **Licence** : MIT (voir [LICENSE](LICENSE)).

## Table des matières

- [📝 Changelog](#-changelog)
- [🔍 Pourquoi GÖZ ?](#-pourquoi-göz-)
- [✨ Fonctionnalités v0.1](#-fonctionnalités-v01)
- [✅ Le verdict OUI, PARTIEL ou NON](#-le-verdict-oui-partiel-ou-non)
- [🚫 Limites honnêtes](#-limites-honnêtes)
- [🛠 Installation](#-installation)
- [▶️ Utilisation](#-utilisation)
- [📁 Structure du projet](#-structure-du-projet)
- [📦 Emballer et distribuer](#-emballer-et-distribuer)
- [👩‍💻 Développement](#-développement)
- [🗺 Feuille de route et TODO](#-feuille-de-route-et-todo)
- [🌐 Portage vers Chrome](#-portage-vers-chrome)
- [❓ FAQ](#-faq)
- [🔗 Ressources externes](#-ressources-externes)
- [🤝 Contribuer](#-contribuer)
- [👤 Auteur et crédits](#-auteur-et-crédits)
- [📄 Licence](#-licence)

## 🔍 Pourquoi GÖZ ?

Un site web peut lancer de petits programmes dans votre navigateur. Ces programmes
lisent des informations que votre navigateur expose librement :

- votre écran, votre système, votre navigateur, vos langues, votre fuseau horaire ;
- le dessin exact de votre carte graphique (Canvas, WebGL) ;
- le son que produit votre carte son (AudioContext) ;
- les polices installées, les API disponibles, la vitesse de votre processeur.

Aucune de ces données n'est secrète. Mais **la combinaison** de toutes ces données est
souvent unique. Deux sites qui reçoivent la même combinaison peuvent vous reconnaître
sans cookie, même après un redémarrage du navigateur. C'est le **fingerprinting**.

GÖZ fait ce constat pour vous : il rejoue les mêmes lectures localement, les classe par
niveau de risque et calcule votre **empreinte globale SHA-256**. Si deux sites
obtiennent le même hash, ils peuvent vous suivre. Changez vos préférences ou vos
extensions, et le hash change.

## ✨ Fonctionnalités v0.1

| # | Bloc | Ce qu'il fait |
|---|---|---|
| 1 | ❓ Panneau QA « Est-ce que les sites le savent ? » | 13 questions courantes, réponses en langage simple avec verdict **OUI / PARTIEL / NON**, dans la langue choisie |
| 2 | 🧬 Empreinte JavaScript | 12 sections de collecte : Général (navigator), Écran, Préférences et fuseau, Canvas, WebGL, Audio, Polices, DOM et stockage, APIs appareils, Navigation et timing, WebRTC et Client Hints, Cohérence (anti-falsification) |
| 3 | 🔑 Empreinte globale SHA-256 | Hash SHA-256 de toutes les valeurs collectées (`crypto.subtle`) |
| 4 | 🚦 Niveaux de risque | Chaque donnée reçoit 1 à 3 points ● (vert, jaune, orange, rouge) selon sa capacité à identifier l'utilisateur |
| 5 | 🌐 Panneau réseau « Ce que le serveur voit » | IP publique, ville approximative en option (case à cocher dans le panneau, via `ipwho.is`, désactivée par défaut), en-têtes HTTP réellement envoyés, nombre de requêtes observées, requêtes avec cookies, domaines tiers appelés depuis la page |
| 6 | 📤 Exports | Copie de l'analyse complète en JSON dans le presse-papiers, téléchargement CSV (`fingerprint.csv`) |
| 7 | ↻ Réanalyse | Bouton « Réanalyser » pour relancer le scan après un changement de réglages ; bouton « Actualiser le réseau » et « Effacer l'historique observé » pour le panneau réseau |
| 8 | 🌍 Langues | Interface en anglais, français et turc ; langue automatique selon le navigateur ou choix manuel dans la popup (mémorisé) |
| 9 | ⚖️ Estimation locale d'unicité | Entropie estimée en bits (somme pondérée par la rareté locale des valeurs : les valeurs rares comptent plus que les valeurs courantes), affichée sous le hash global, avec un niveau : faible, moyen, élevé, très élevé |
| 10 | 🛡️ Cohérence, WebRTC et Client Hints | Détection d'incohérences (webdriver, headless, UA/plateforme, tactile, langues, CPU/RAM), candidats WebRTC et fuite d'IP locale, Client Hints (`userAgentData`, en-têtes `Sec-CH-UA`), état des permissions (géolocalisation, caméra, microphone) |
| 11 | 🔗 Sites de test externes | Bloc repliable avec liens cliquables vers BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique, CreepJS, DNS Leak Test et Wireshark, pour ce que GÖZ ne peut pas voir seul (TLS/JA3, fuite DNS, unicité réelle) |
| 12 | ⚙️ Page d'options | Réglages accessibles depuis la popup (bouton « ⚙️ Réglages ») ou depuis le menu de l'extension : langue de l'interface (Auto, English, Français, Türkçe) et case « ville approximative par IP » (décochée par défaut). Réglages enregistrés automatiquement, en anglais, français et turc |

**Langues de l'interface** : anglais (langue par défaut), français et turc. En mode
« Automatique », l'extension suit la langue d'interface du navigateur : fr → fr,
tr → tr, sinon en. Le menu de langue en haut à droite de la popup (ou la page
d'options, bouton « ⚙️ Réglages ») force English, Français ou Türkçe, même si le
navigateur est dans une autre langue. Le choix est enregistré dans `storage.local`
(clé `gozLang`). Les traductions sont dans
`goz/_locales/en`, `goz/_locales/fr` et `goz/_locales/tr` ; elles sont chargées par
`goz/i18n.js`.

## ✅ Le verdict OUI, PARTIEL ou NON

En haut des résultats, le panneau **« ❓ Est-ce que les sites le savent ? »** répond
directement à 13 questions. Chaque question reçoit une seule réponse :

| # | Question | Verdict | Réponse de GÖZ (résumé) |
|---|---|---|---|
| 1 | Quelle taille d'écran ont-ils ? | **OUI** | `screen.width/height` est lisible. Avec Resist Fingerprinting (Firefox), la valeur est arrondie par paliers de 200 px. |
| 2 | Quel système d'exploitation ? | **OUI** | Déduit de `User-Agent` et `Platform`. |
| 3 | Quel navigateur et quelle version ? | **OUI** | `User-Agent` et API spécifiques (Firefox, WebKit, Blink). |
| 4 | Ma langue et ma région ? | **OUI** | Langues (`navigator.languages`) et fuseau horaire (`Intl.DateTimeFormat`). |
| 5 | La puissance de mon ordinateur ? | **PARTIEL** | Cœurs CPU et RAM sont arrondis par Firefox. Le renderer graphique réel est masqué si RFP est actif. |
| 6 | Les polices installées sur mon PC ? | **PARTIEL** | Détection indirecte par mesure de largeur de rendu. Avec RFP, seules les polices standard sont visibles. |
| 7 | Mon adresse IP ? | **NON** (pour JavaScript) | Le JavaScript de la page ne peut pas la lire. Le serveur, lui, la voit toujours : voir le panneau réseau. |
| 8 | Ma position GPS exacte ? | **NON** | Jamais sans autorisation explicite (Geolocation API). Zone approximative possible via fuseau, langue et IP. |
| 9 | Mes fichiers, historique, mots de passe ? | **NON** | Inaccessibles sans action de l'utilisateur. L'astuce CSS `:visited` est corrigée partout depuis les années 2010. |
| 10 | Ma webcam et mon micro ? | **NON** | Jamais activés sans permission. Le site peut seulement savoir que le matériel existe après autorisation. |
| 11 | Ma batterie ? | **NON** | L'API Battery a été retirée de Firefox en 2022 à cause du fingerprinting. |
| 12 | Mon adresse MAC et mes appareils Bluetooth ? | **NON** | L'adresse MAC ne quitte jamais le réseau local. Bluetooth exige une interaction. Les API USB, Serial et HID indiquent seulement leur présence. |
| 13 | Une empreinte unique me suivant partout ? | **OUI** | Canvas, WebGL, audio, polices et fuseau combinés forment une empreinte quasi unique, même sans cookie. Chaque ligne ●●● est une brique de cette empreinte. |

## 🚫 Limites honnêtes

GÖZ montre ce que **JavaScript côté client** peut lire, et une partie de ce que le
serveur reçoit. Il ne montre pas tout :

- **Pas d'empreinte TLS / JA3 ni de test de fuite DNS** : la poignée de main TLS et les
  requêtes DNS ne sont pas accessibles depuis une extension. Ces tests demandent un serveur :
  la popup donne des liens cliquables vers des sites externes (BrowserLeaks, DNS Leak Test).
- **Ville approximative par IP** : sur demande uniquement. Si vous cochez la case du panneau
  réseau, GÖZ demande la ville au service externe `ipwho.is` (votre IP est alors envoyée à ce
  service). C'est une indication de ville, pas une position GPS. La case est décochée par
  défaut : sans elle, l'extension reste locale.
- **Pas de latence réseau ni de mesure fine du serveur**.
- **Pas de déductions côté serveur** : GÖZ ne montre pas les croisements que fait un
  serveur entre votre IP, votre User-Agent et vos requêtes pour deviner votre ville
  ou votre appareil.
- **Pas de profil publicitaire** : GÖZ n'interroge aucune base de données publicitaire.
- **WebRTC sans serveur STUN** : GÖZ montre les candidats locaux (adresse locale ou nom
  mDNS). Il n'utilise pas de serveur STUN externe, donc il ne teste pas la fuite via STUN.
- **Entropie estimée** : c'est une formule locale pondérée par la rareté connue de certaines
  valeurs (Windows, 1920×1080 ou 4 cœurs comptent moins ; les valeurs rares comptent plus).
  Ce n'est pas un score statistique comparé à des visiteurs réels : pour cela, utilisez les
  liens vers Cover Your Tracks ou AmIUnique dans la popup.
- **Cohérence heuristique** : GÖZ repère les incohérences simples (webdriver, headless,
  UA/plateforme, tactile, langues, CPU/RAM). Il ne prouve pas qu'un Canvas est falsifié.
- **Panneau réseau partiel** : il couvre l'IP publique, les en-têtes HTTP envoyés, le
  nombre de requêtes et les domaines tiers de la page active. Il ne montre pas les
  cookies tiers dans le détail.
- **Pas un bloqueur** : GÖZ observe, il ne bloque pas les traqueurs et ne modifie pas
  votre empreinte.

Pour compléter, utilisez Cover Your Tracks (EFF), BrowserLeaks, uBlock Origin ou
Canvas Blocker (voir [Ressources externes](#-ressources-externes)). La popup propose
aussi des liens cliquables vers ces sites de test externes.

## 🛠 Installation

Construisez d'abord les paquets (voir [Emballer et distribuer](#-emballer-et-distribuer)) :
`./scripts/build.sh` crée `dist/firefox/`, `dist/chrome/`, le `.xpi` et le `.zip`.

### Firefox (Manifest V2, Firefox 78+)

#### Méthode 1 — Module temporaire (développement)

1. Ouvrez Firefox et tapez `about:debugging#/runtime/this-firefox` dans la barre d'adresse.
2. Cliquez sur **« Charger un module temporaire… »**.
3. Sélectionnez le fichier `goz/manifest.json`.
4. Cliquez sur l'icône 👁 GÖZ dans la barre d'outils. L'analyse démarre.

> Un module temporaire est retiré au redémarrage de Firefox. Pour un usage quotidien,
> utilisez la méthode 2.

#### Méthode 2 — Fichier `.xpi` signé (AMO)

1. Créez le fichier `.xpi` (voir [Emballer et distribuer](#-emballer-et-distribuer)).
2. Créez un compte développeur sur [addons.mozilla.org](https://addons.mozilla.org/developers/).
3. Cliquez sur **« Soumettre un module »**, choisissez la distribution **« Pour compte personnel »**
   (non listé) ou **« Sur ce site »**.
4. Téléversez le `.xpi` (ou le `.zip` produit par `web-ext build`).
5. Mozilla signe le module. Téléchargez le `.xpi` signé.
6. Dans Firefox : `about:addons` → roue dentée → **« Installer un module depuis un fichier… »**
   → choisissez le `.xpi` signé.

### Chrome, Edge, Brave, Opera, Vivaldi (Manifest V3)

#### Méthode 1 — Dossier non empaqueté (développement)

1. Lancez `./scripts/build.sh` (crée `dist/chrome/`).
2. Ouvrez `chrome://extensions` (ou `edge://extensions`, `brave://extensions`,
   `opera://extensions`).
3. Activez le **mode développeur**.
4. Cliquez sur **« Charger l'extension non empaquetée »** et choisissez `dist/chrome/`.
5. Épinglez l'icône 👁 GÖZ et cliquez dessus.

#### Méthode 2 — Chrome Web Store

1. Lancez `./scripts/build.sh` (crée `dist/goz-0.1.0-chrome.zip`).
2. Ouvrez le [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   (compte développeur payant).
3. Créez un article, téléversez le `.zip`, remplissez la fiche et publiez.

### Safari (macOS)

Safari n'accepte pas directement une extension WebExtension. Il faut convertir le dossier
`dist/chrome/` avec `xcrun safari-web-extension-converter dist/chrome` dans Xcode, puis
signer et distribuer via un compte Apple Developer. Cette étape n'est pas automatisée
dans ce dépôt et peut demander des ajustements.

## ▶️ Utilisation

Cliquez sur l'icône 👁 GÖZ. La popup s'ouvre (620 px de large, thème sombre) et
lance deux actions : le scan JavaScript et le chargement du panneau réseau.

En haut à droite, un menu **langue** propose : Automatique (navigateur), English,
Français, Türkçe. Changer la langue relance le scan dans la langue choisie et
mémorise votre choix pour la prochaine ouverture.

De haut en bas :

1. **Ligne d'état** : « Analyse en cours… », puis « Analyse terminée — N donnée(s) très
   discriminante(s) détectée(s) ».
2. **Boutons** :
   - **↻ Réanalyser** : relance le scan JavaScript complet.
   - **📋 Copier (JSON)** : copie l'analyse complète dans le presse-papiers.
   - **⬇ Export CSV** : télécharge `fingerprint.csv` (séparateur `;`, colonnes
     Catégorie, Donnée, Valeur, Risque).
   - **⚙️ Réglages** : ouvre la page d'options (langue de l'interface et case
     « ville approximative par IP »).
   - **↻ Actualiser le réseau** : recharge le résumé réseau de la page active.
   - **🗑 Effacer l'historique observé** : vide les requêtes et domaines tiers observés
     depuis le démarrage.
3. **🌐 Ce que le serveur voit (réseau — sans JavaScript)** :
   - IP publique (via `api.ipify.org`) ;
   - case à cocher « Rechercher ma ville approximative via ipwho.is » (décochée par défaut) :
     si elle est cochée, la ville approximative donnée par le service externe `ipwho.is` à
     partir de l'IP s'affiche (ce n'est pas une position GPS) ; sinon la ligne indique
     « désactivé ». Le choix est mémorisé ;
   - hôte de la page analysée ;
   - nombre de requêtes observées et nombre de requêtes avec cookie ;
   - en-têtes envoyés (via `httpbin.org/header`) : `User-Agent`, `Accept`,
     `Accept-Language`, `Accept-Encoding`, `DNT`, `Sec-Fetch-Mode`, `Sec-Fetch-Site`,
     `X-Goz-Probe`, `Cookie` ;
   - domaines tiers appelés depuis la page active, avec leur nombre d'appels.
4. **🔗 Ce que GÖZ ne voit pas : sites de test externes** (bloc repliable) : liens
   cliquables vers BrowserLeaks, BrowserLeaks TLS/JA3, Cover Your Tracks (EFF), AmIUnique,
   CreepJS, DNS Leak Test et Wireshark. Ces sites ne font pas partie de GÖZ ; ils s'ouvrent
   dans un nouvel onglet et reçoivent votre adresse IP comme n'importe quel site.
5. **Empreinte globale (SHA-256)** : votre hash global. Deux sites qui obtiennent le même
   hash peuvent vous identifier sans cookie. Juste en dessous, l'**estimation locale
   d'unicité (entropie)** affiche un nombre de bits et un niveau (faible, moyen, élevé,
   très élevé).
6. **❓ Est-ce que les sites le savent ?** : les 13 questions et leurs verdicts.
7. **Les 12 sections de collecte**, chacune dépliable :
   🧭 Général (navigator) · 🖥️ Écran et affichage · ⚙️ Préférences et fuseau horaire ·
   🎨 Canvas · 🧊 WebGL · 🔊 Audio · 🔤 Polices installées · 🧬 DOM et stockage ·
   📡 APIs appareils et capteurs · 🕒 Navigation et timing (avec un benchmark CPU simple) ·
   📡 WebRTC et Client Hints · 🛡️ Cohérence (anti-falsification).
   Chaque ligne affiche : libellé, valeur, niveau de risque.
8. **ℹ️ À propos et limites** (en pied de page) : rappel du fonctionnement et des limites.

Lecture du risque : chaque ligne affiche 1 à 3 points ● colorés (vert → rouge). Le
survol affiche le libellé : faible, moyen, élevé.

## 📁 Structure du projet

```
.
├── README.md            # ce fichier (documentation du dépôt)
├── LICENSE              # licence MIT
├── .gitignore           # ignore *.xpi, dist/ et node_modules/
├── scripts/
│   ├── build.sh         # construit dist/firefox/, dist/chrome/, le .xpi et le .zip
│   └── make_icons.py    # régénère les icônes (œil orange) en PNG pur Python
├── goz/                 # source unique de l'extension
│   ├── manifest.json    # manifeste Firefox MV2 (nom, version, permissions, popup,
│   │                    #   default_locale "en", auteur)
│   ├── manifest.chrome.json  # manifeste Chromium MV3 (action, service_worker,
│   │                    #   host_permissions)
│   ├── i18n.js          # traductions : mode auto / en / fr / tr, fonction t(), alias api
│   ├── _locales/        # traductions de l'interface (en, fr, tr)
│   │   ├── en/messages.json   # anglais (langue par défaut)
│   │   ├── fr/messages.json   # français
│   │   └── tr/messages.json   # turc
│   ├── background.js    # script d'arrière-plan non persistant : observation webRequest,
│   │                    #   IP publique, en-têtes envoyés, résumé réseau pour la popup
│   ├── collect.js       # collecteurs JavaScript (12 sections, dont cohérence et WebRTC),
│   │                    #   calcul SHA-256, entropie estimée, 13 réponses QA, runFullScan()
│   ├── popup.html       # structure de la popup (boutons, panneau réseau, résultats)
│   ├── popup.js         # rendu des résultats, boutons, exports JSON/CSV, panneau réseau,
│   │                    #   menu de langue, bouton Réglages
│   ├── popup.css        # style sombre de la popup
│   ├── options.html     # page de réglages (langue, case ville par IP)
│   ├── options.js       # logique des réglages (storage.local + message setGeoEnabled)
│   ├── options.css      # style de la page de réglages
│   ├── README.md        # copie de cette documentation + changelog v0.1
│   └── icons/
│       ├── icon-48.png  # icône 48×48
│       ├── icon-96.png  # icône 96×96
│       └── icon-128.png # icône 128×128 (Chrome Web Store)
└── _docs/               # documentation technique générée (index DocBot, fiches par fichier)
```

Permissions demandées dans `manifest.json` :

| Permission | Raison |
|---|---|
| `activeTab` | Accéder à l'onglet actif quand vous ouvrez la popup |
| `storage` | Mémoriser la langue choisie (`storage.local`) et l'état réseau de session (`storage.session`) |
| `tabs` | Lire l'URL de l'onglet actif pour le panneau réseau |
| `webRequest` | Observer les en-têtes des requêtes (`onSendHeaders`) |
| `<all_urls>` | Observer les requêtes de tous les sites (dans `host_permissions` pour le manifeste Chrome) |

## 📦 Emballer et distribuer

Un `.xpi` (Firefox) ou un `.zip` (Chrome) est une simple archive ZIP. Le fichier
`manifest.json` doit être **à la racine de l'archive**, pas dans un sous-dossier.

### Script de construction (recommandé)

```bash
./scripts/build.sh
```

Il produit dans `dist/` (ignoré par git) :

| Fichier | Usage |
|---|---|
| `dist/goz-0.1.0-firefox.xpi` | À signer sur AMO, puis installer dans Firefox |
| `dist/firefox/` | Dossier à charger dans `about:debugging` |
| `dist/goz-0.1.0-chrome.zip` | À téléverser sur le Chrome Web Store |
| `dist/chrome/` | Dossier à charger dans `chrome://extensions` (mode développeur) |

Le script copie `goz/manifest.json` pour Firefox et `goz/manifest.chrome.json` (renommé
`manifest.json`) pour Chromium. Le code JavaScript est le même pour tous les navigateurs.

### Construction manuelle (Firefox)

Depuis la racine du dépôt :

```bash
cd goz
zip -r ../goz-0.1.0.xpi manifest.json background.js collect.js i18n.js popup.html popup.js popup.css options.html options.js options.css icons _locales
```

Le fichier `goz-0.1.0.xpi` est créé à la racine du dépôt (ignoré par git via `*.xpi`).

Alternative avec `web-ext` (sans installation) :

```bash
npx web-ext build --source-dir goz --artifacts-dir web-ext-artifacts
```

Cela produit `web-ext-artifacts/goz-0.1.0.zip`.

⚠️ **Piège courant** : depuis la racine, ne faites pas
`zip -r goz-0.1.0.xpi goz/`. L'archive contiendrait un dossier `goz/` au-dessus de
`manifest.json`, et le navigateur refuserait le module. Vérifiez avec :

```bash
unzip -l goz-0.1.0.xpi
```

La première ligne utile doit être `manifest.json`, pas `goz/manifest.json`.

Pour distribuer : téléversez le `.xpi` (ou le `.zip`) sur
[addons.mozilla.org](https://addons.mozilla.org/developers/) pour signature, ou
hébergez le `.xpi` signé sur votre site. Pour Chrome, Edge, Brave et Opera, le même
`.zip` (`dist/goz-0.1.0-chrome.zip`) se téléverse sur le Chrome Web Store (ou Edge
Add-ons, Opera Add-ons). `goz/README.md` est inclus dans le dépôt mais n'est pas
nécessaire au fonctionnement de l'extension.

## 👩‍💻 Développement

Aucune dépendance : JavaScript natif. Le script `scripts/build.sh` ne fait que copier
les fichiers et créer les archives (il utilise `zip`).

```bash
# Vérifier le manifeste et le code
npx web-ext lint --source-dir goz

# Lancer Firefox avec l'extension chargée automatiquement
npx web-ext run --source-dir goz
```

Icônes : `python3 scripts/make_icons.py` régénère `goz/icons/icon-48.png`,
`icon-96.png` et `icon-128.png` (œil orange sur fond sombre, sans dépendance).

Chargement manuel Firefox : `about:debugging#/runtime/this-firefox` → « Charger un module
temporaire… » → `goz/manifest.json`. Après chaque modification, cliquez sur
**« Recharger »** dans `about:debugging`.

Chargement Chrome : `./scripts/build.sh`, puis `chrome://extensions` → mode développeur →
« Charger l'extension non empaquetée » → `dist/chrome/`. Après une modification, relancez
`./scripts/build.sh` et cliquez sur **« Actualiser »** dans `chrome://extensions`.

### Conventions de code

- Deux espaces d'indentation, guillemets doubles, point-virgule, `"use strict"`.
- Commentaires en français.
- Dans `collect.js`, chaque collecteur est une méthode `async` de l'objet `Collectors`.
- `popup.js` construit le DOM avec `document.createElement` et `textContent` (pas de
  HTML injecté depuis les valeurs collectées).
- Le code utilise un alias `api` (`browser` s'il existe, sinon `chrome`) pour marcher
  sur Firefox et sur Chromium.
- `background.js` garde l'état en mémoire (maximum 400 requêtes), le copie dans
  `storage.session` quand l'API existe (service worker MV3, page événementielle MV2) et
  répond par messages `api.runtime.sendMessage` : `getNetworkSummary`, `getAllTrackers`,
  `toggleMonitoring`, `resetNetwork`.

### Textes et traductions

Tout texte visible par l'utilisateur passe par une clé i18n. Utilisez `t("ma_cle")` dans
`popup.js` et `collect.js` (fonction fournie par `i18n.js`). Ajoutez la clé dans les trois
fichiers `goz/_locales/en/messages.json`, `goz/_locales/fr/messages.json` et
`goz/_locales/tr/messages.json`. Les substitutions utilisent `$1`, `$2`, etc. Les noms
de clés ne contiennent que des lettres, des chiffres et `_` (pas de point). Le menu de
langue appelle `gozSetLanguage()` ; la préférence est stockée sous `gozLang`.

### Ajouter un collecteur

1. Dans `goz/collect.js`, ajoutez une méthode `async maSection()` dans `Collectors`.
   Elle retourne un tableau d'objets `{ label, value, risk }`. Les libellés passent par
   `t("cle_i18n")` (une clé par langue dans `_locales`).
   `risk` vaut `0` (banal, partagé par beaucoup d'utilisateurs), `1` (faible),
   `2` (moyen) ou `3` (très discriminant).
2. Dans `runFullScan()`, ajoutez une entrée dans le tableau `sections`, par exemple
   `{ title: "📌 Ma section", fn: Collectors.maSection }`.
3. Si la donnée mérite une réponse dans le panneau QA, ajoutez un `add(...)` dans
   `buildQaResults()` avec l'un des verdicts `VERDICTS.KNOWN`, `VERDICTS.PARTIAL` ou
   `VERDICTS.NO`.
4. Rechargez l'extension et vérifiez que la section apparaît, que le hash global change
   et que l'export CSV contient les nouvelles lignes.

## 🗺 Feuille de route et TODO

### v0.1 (actuelle) — Firefox et Chromium
- [x] Scan JavaScript en 10 sections (navigator, écran, préférences, Canvas, WebGL,
      Audio, polices, DOM, APIs appareils, timing)
- [x] Empreinte globale SHA-256
- [x] Panneau QA : 13 questions, verdicts OUI / PARTIEL / NON
- [x] Panneau réseau : IP publique, en-têtes envoyés, cookies, domaines tiers
- [x] Exports JSON (presse-papiers) et CSV
- [x] Page « À propos et limites »
- [x] Interface en 3 langues (en, fr, tr) avec détection automatique par la langue du navigateur
- [x] Choix manuel de la langue dans la popup (Auto, English, Français, Türkçe), mémorisé
- [x] Compatibilité Chromium : manifeste MV3, service worker, alias `api`, build multi-navigateurs
- [x] Cohérence anti-falsification (webdriver, headless, UA/plateforme, tactile, langues, CPU/RAM)
- [x] WebRTC (candidats locaux, fuite d'IP locale) et Client Hints (`userAgentData`, `Sec-CH-UA`)
- [x] État des permissions (géolocalisation, caméra, microphone)
- [x] Estimation locale d'unicité (entropie en bits, pondérée par la rareté des valeurs)
- [x] Nouvelle icône : œil orange sur fond sombre (48, 96, 128 px)
- [x] Ville approximative par IP en option : case à cocher dans le panneau réseau (décochée par défaut, choix mémorisé), service externe `ipwho.is`, message clair
- [x] Liens cliquables vers les sites de test externes (BrowserLeaks, TLS/JA3, Cover Your Tracks, AmIUnique, CreepJS, DNS Leak Test, Wireshark)

### v0.2 — Bouclier anti-fingerprint
- [ ] Bouton pour activer / désactiver `privacy.resistFingerprinting` (avec explication)
- [ ] Recommandations personnalisées selon les risques détectés
- [ ] Comparaison de deux analyses (avant / après changement de réglages)
- [ ] Aperçu des en-têtes avant envoi

### v0.3 — Réseau approfondi
- [ ] Empreinte TLS / JA3 (demande un serveur — lien externe fourni dans la popup)
- [x] Géolocalisation approximative de l'IP en option (case à cocher décochée par défaut, ville via le service externe `ipwho.is`)
- [ ] Latence et détail par requête (méthode, type, taille)
- [ ] Historique réseau par onglet

### v1.0 — Distribution
- [x] Portage Chrome / Chromium (Manifest V3)
- [ ] Publication sur addons.mozilla.org (AMO) et Chrome Web Store
- [x] Traductions (anglais, français, turc)
- [x] Page d'options (langue + case ville par IP), accessible depuis la popup et le menu de l'extension
- [ ] Safari (conversion Xcode + compte Apple Developer)

## 🌐 Portage vers Chrome

Le portage est en place : le même code tourne avec `goz/manifest.json` (Firefox MV2) et
`goz/manifest.chrome.json` (Chromium MV3). `./scripts/build.sh` prépare les deux paquets.
Tableau des correspondances appliquées :

| Sujet | Firefox MV2 | Chrome MV3 (fait) |
|---|---|---|
| Clé de version | `"manifest_version": 2` | `"manifest_version": 3` |
| Popup | `browser_action` | `action` |
| Script d'arrière-plan | `background.scripts` + `persistent: false` | `background.service_worker` (un seul fichier, sans état persistant garanti) |
| API navigateur | `browser.*` (promesses) | `chrome.*` (promesses) ; garder un petit adaptateur si besoin |
| Permissions d'hôte | `<all_urls>` dans `permissions` | `<all_urls>` déplacé dans `host_permissions` |
| Observation réseau | `webRequest.onSendHeaders` | même écoute, mais l'état doit vivre dans `chrome.storage.session` ou `storage.local` |
| Blocage réseau (futur) | `webRequest` bloquant | `declarativeNetRequest` |
| Identifiant Firefox | `browser_specific_settings.gecko` | à retirer ou ignorer côté Chrome |
| Minimum | Firefox 78.0 | préciser `minimum_chrome_version` |
| Signature | AMO (addons.mozilla.org) | Chrome Web Store |

Points d'attention :

- Un service worker s'arrête quand il est inactif. `background.js` sauvegarde donc son
  état dans `storage.session` (quand l'API existe) et le recharge au réveil.
- En MV3, `webRequest.onSendHeaders` reste disponible en observation avec
  `host_permissions: ["<all_urls>"]`. Le blocage éventuel passera par
  `declarativeNetRequest`.
- La popup utilise le même HTML et les mêmes scripts ; `i18n.js` fournit l'alias `api`
  et le chargement des traductions pour Firefox et Chromium.
- `crypto.subtle`, `navigator.clipboard` et les API de collecte (canvas, WebGL, audio)
  fonctionnent de la même façon dans la popup.
- Safari : convertir `dist/chrome/` avec `xcrun safari-web-extension-converter` (macOS,
  Xcode, compte Apple Developer). Ce n'est pas automatisé ici.

## ❓ FAQ

**GÖZ envoie-t-il mes données quelque part ?**
Non. L'analyse et les résultats restent dans la popup. Rien n'est stocké sur un serveur.
Deux services externes sont contactés pour le panneau réseau : `api.ipify.org` (votre IP
publique seule) et `httpbin.org/header` (les en-têtes envoyés). Un troisième, `ipwho.is`
(ville approximative), n'est contacté que si vous cochez la case « Rechercher ma ville
approximative » dans le panneau réseau (décochée par défaut). Ces services reçoivent la
requête, comme n'importe quel site que vous visitez. Le bouton « Effacer l'historique
observé » vide l'état en mémoire du script d'arrière-plan. Les sites de test listés dans
la popup (BrowserLeaks, Cover Your Tracks…) ne sont contactés que si vous cliquez dessus.

**Quelle est la différence avec Cover Your Tracks (EFF) ?**
Cover Your Tracks teste votre protection contre le pistage sur son propre site et vous
donne un score. GÖZ collecte les données brutes dans votre navigateur, les explique en
français simple (13 questions OUI / PARTIEL / NON), calcule votre hash SHA-256 et montre
ce que le serveur voit sur la page que vous consultez. Les deux sont complémentaires.

**Comment réduire mon empreinte ?**
Activez la protection renforcée contre le pistage (Mode strict), activez
`privacy.resistFingerprinting` dans `about:config` (attention : cela modifie aussi le
fuseau horaire et la résolution affichés), installez uBlock Origin et éventuellement
Canvas Blocker, et limitez les polices exotiques. Rouvrez GÖZ ensuite : le hash global
doit changer.

**Pourquoi le Ö de GÖZ ?**
GÖZ est le mot turc pour « œil ». Le tréma se prononce comme le « eu » de « fleur ».
Le mot se dit donc « gueuz ». Sans le tréma, on lirait « goze ».

**Pourquoi GÖZ ne voit-il pas mon adresse IP côté JavaScript ?**
Parce que le JavaScript d'une page n'a pas accès à l'IP source de la connexion. C'est
le serveur qui la voit. GÖZ l'affiche dans le panneau réseau, pas dans le scan JavaScript.

**Le hash change à chaque analyse ?**
Non, le hash est stable si vos données ne changent pas. Il change quand vous modifiez
vos réglages, extensions, polices, écran ou préférences de langue.

**Comment la langue de l'extension est-elle choisie ?**
Par défaut (« Automatique »), elle suit la langue d'interface du navigateur : français →
français, turc → turc, sinon anglais. Vous pouvez forcer English, Français ou Türkçe
avec le menu en haut à droite de la popup. Le choix est mémorisé : il ne change pas si
vous voyagez ou si la langue du navigateur change.

**GÖZ fait-il comme CreepJS ou BrowserLeaks ?**
En partie : cohérence anti-falsification, WebRTC local, Client Hints, permissions,
Canvas, WebGL, Audio, polices, IP publique, ville approximative et en-têtes envoyés. Le
TLS/JA3, la fuite DNS et le score « unique parmi X visiteurs » demandent un serveur : cela
reste le rôle de ces sites. La popup de GÖZ contient des liens cliquables vers eux.

**L'extension marche-t-elle sur tous les navigateurs ?**
Elle est prête pour Firefox 78+ et pour les navigateurs Chromium : Chrome, Edge, Brave,
Opera, Vivaldi. Un seul code source, deux manifestes, un script `scripts/build.sh`.
Safari demande une conversion Apple avec Xcode sur macOS (non automatisée).

## 📝 Changelog

### Non publié (après v0.1) — analyse locale avancée, icône et multi-navigateurs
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

## 🔗 Ressources externes

- [Cover Your Tracks — EFF](https://coveryourtracks.eff.org/) : test d'empreinte et de pistage.
- [EFF — Comment fonctionne le fingerprinting](https://coveryourtracks.eff.org/learn/) : explications.
- [BrowserLeaks](https://browserleaks.com/) : tests détaillés (Canvas, WebGL, polices, WebRTC…).
- [BrowserLeaks — TLS/JA3](https://browserleaks.com/tls) : signature de la poignée de main TLS.
- [AmIUnique](https://amiunique.org/) : votre empreinte comparée à celle d'autres visiteurs.
- [CreepJS](https://abrahamjuliot.github.io/creepjs/) : tests avancés d'empreinte et d'anti-falsification.
- [DNS Leak Test](https://www.dnsleaktest.com/) : quels serveurs DNS résolvent vos requêtes.
- [Wireshark](https://www.wireshark.org/) : logiciel pour enregistrer et inspecter votre propre trafic.
- [MDN — WebExtensions](https://developer.mozilla.org/fr/docs/Mozilla/Add-ons/WebExtensions) : documentation des API Firefox.
- [MDN — Manifest V3](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json) : référence du manifeste.
- [MDN — Resist Fingerprinting](https://support.mozilla.org/kb/resist-fingerprinting) : réglage `privacy.resistFingerprinting`.
- [Mozilla Bugzilla — resistFingerprinting](https://bugzilla.mozilla.org/buglist.cgi?quicksearch=resistFingerprinting) : tickets liés à RFP.
- [addons.mozilla.org — Développeurs](https://addons.mozilla.org/developers/) : signature et publication.

## 🤝 Contribuer

Les contributions sont bienvenues : nouveau collecteur, correction, traduction, portage
Chrome.

1. Ouvrez une issue pour décrire le besoin ou le bug.
2. Créez une branche par sujet.
3. Suivez les [conventions de code](#-développement).
4. Lancez `npx web-ext lint --source-dir goz` avant de proposer la modification.
5. Décrivez dans la demande de fusion ce que vous avez changé et pourquoi.

Ne joignez jamais de données personnelles réelles (IP, empreinte, JSON exporté) dans une
issue.

## 👤 Auteur et crédits

- **Auteur** : David HARPUTOGLU — <kasparof57@gmail.com>
- **Aide** : projet réalisé avec l'aide d'une IA (code, documentation, traductions)
- **Traductions** : anglais, français, turc

## 📄 Licence

MIT — voir le fichier [LICENSE](LICENSE).
