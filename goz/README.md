# 👁 GÖZ — extension Firefox — v0.1

> « GÖZ » signifie « l'œil » en turc : voyez enfin ce que les sites web voient de vous.

## Changelog

### v0.1 (première version) — Firefox uniquement
- Panneau complet d'empreinte numérique : général, écran, canvas, WebGL, audio, polices, APIs, fuseau horaire…
- Bloc QA « ❓ Est-ce que les sites le savent ? » (badges OUI / PARTIEL / NON)
- Panneau réseau « Ce que le serveur voit » : IP publique, en-têtes HTTP envoyés, traqueurs tiers
- Empreinte globale SHA-256 + niveaux de risque par donnée
- Exports JSON et CSV

Une extension Firefox **100 % locale** qui affiche **tout ce qu'un site web peut voir
de votre navigateur** via JavaScript (le "fingerprinting" / empreinte numérique).

**Feuille de route :** Firefox d'abord (version actuelle), puis portage Chrome/Chromium
(Manifest V3) et les autres navigateurs basés sur WebExtension.

## Ce qu'elle montre

| Catégorie | Exemples de données visibles par les sites |
|---|---|
| Général | User-Agent, plateforme, langues, CPU, RAM, Do Not Track… |
| Écran | Résolution, pixel ratio, profondeur couleur, media queries |
| Canvas | Hash du rendu canvas (très discriminant) |
| WebGL | Modèle exact de carte graphique, extensions GL |
| Audio | Hash du traitement audio (très discriminant) |
| Polices | Liste des polices installées (mesure de largeur) |
| APIs | WebRTC, Bluetooth, USB, batterie, capteurs… |
| Timing | Fuseau horaire, vitesse CPU, horloge haute résolution |

Chaque donnée est notée avec un niveau de risque ●●● (capacité à vous identifier
unique­ment), et une **empreinte globale SHA-256** est calculée : si deux sites
obtiennent le même hash, ils peuvent vous suivre sans cookies.

## ❓ Le panneau « Est-ce que les sites le savent ? »

En haut des résultats, GÖZ répond directement, en français simple, à chaque question
courante — avec un verdict clair **OUI / PARTIEL / NON** :

| Question | Verdict |
|---|---|
| Taille de mon écran ? | **OUI** (résolution exacte ou arrondie selon vos réglages) |
| Mon système d'exploitation ? | **OUI** (déduit du User-Agent / Platform) |
| Mon navigateur et sa version ? | **OUI** |
| Ma langue et mon fuseau horaire ? | **OUI** |
| La puissance de mon CPU / ma RAM ? | **PARTIEL** (valeurs arrondies) |
| Mes polices installées ? | **PARTIEL** (détection indirecte par mesure de rendu) |
| Mon adresse IP ? | **NON pour le JavaScript**, mais **le serveur la voit toujours** → panneau réseau |
| Ma position GPS exacte ? | **NON** (jamais sans votre permission) |
| Mes fichiers, historique, mots de passe ? | **NON** |
| Ma webcam / mon micro ? | **NON** (jamais sans permission) |
| Ma batterie, mon adresse MAC ? | **NON** (API supprimée / jamais exposée) |
| Une empreinte unique me suivant partout ? | **OUI** — c'est le cœur du fingerprinting |

Export possible en JSON (presse-papiers) et CSV.

## Installation (mode développeur)

1. Ouvrez Firefox et tapez `about:debugging#/runtime/this-firefox`
2. Cliquez sur **« Charger un module temporaire… »**
3. Sélectionnez le fichier `manifest.json` de ce dossier
4. Cliquez sur l'icône 👁 GÖZ dans la barre d'outils → l'analyse se lance

> Pour un chargement permanent, vous pouvez zipper le dossier et le signer via
> [addons.mozilla.org](https://addons.mozilla.org/developers/) (AMO), puis
> l'installer en tant qu'extension signée.

## Limites (important)

Cette extension montre ce que **JavaScript côté client** peut lire. Elle ne montre
**pas** ce que le **serveur** voit directement :

- votre adresse IP (publique et locale via WebRTC)
- les en-têtes HTTP envoyés à chaque requête (`User-Agent`, `Accept-Language`, TLS/JA3…)
- les trackers réseau, cookies tiers, empreintes de connexion

Pour ces aspects, complétez avec :
- **[Cover Your Tracks](https://coveryourtracks.eff.org/)** (EFF) — test complet fingerprint + trackers
- **[BrowserLeaks](https://browserleaks.com/)** — WebRTC, canvas, fonts…
- **uBlock Origin + Random Agent Spoofer / Canvas Blocker** pour la protection active

## Confidentialité

Aucune permission réseau, aucun stockage distant, aucune donnée envoyée :
l'analyse tourne uniquement dans la popup de l'extension.
