# ELPERMIS — Code de la Route Tunisie · Avatar Coach IA

Clone fonctionnel et enrichi de [elpermis.com](https://www.elpermis.com/), construit pour le projet **Avatar Coach** :
même promesse (préparer gratuitement au Code de la Route en Tunisie), plus un **avatar coach IA** conversationnel (voix + texte).

## ✨ Fonctionnalités

| Module | Description |
| --- | --- |
| 🏠 **Accueil** | Hero, statistiques, témoignages, les 4 outils (cours, tests, auto-écoles, coach IA) |
| 📖 **Cours gratuits** | Les 9 axes officiels (صنف ب → قواعد الجولان) rédigés en arabe, avec règles d'or |
| 📝 **Tests & Examens** | 15 séries × 30 questions, chrono 30 min, seuil 24/30, تصحيح وشرح فوري, jauge circulaire + تفصيل حسب المحاور |
| 🎙️ **Sarra (Coach IA)** | **Version Electron complète embarquée** (`public/sarra/`) — le moteur facial d'origine (visemes FR/AR calibrés, micro temps réel HeadAudio/AnalyserNode, émotions, clignements), servi avec assets locaux (aucun CDN) dans un cadre dédié de la page Coach. Repli gracieux : monogramme animé si le modèle est absent. Web Speech API + reconnaissance vocale FR/AR, cerveau d'intention FR/AR, **analyse réelle des résultats** |
| 📊 **Ma progression** | KPI, الأداء حسب المحاور, توصية المدرب, historique des tentatives |
| 🏫 **Auto Écoles** | Annuaire des 24 gouvernorats — Ben Arous vérifiée (Auto École Tahar Bouhcine) |
| 🛣️ **Panneaux SVG** | 15+ panneaux dessinés en SVG inline (Stop, Cédez, limitation, Stop…) |

## 🌐 Bilingue FR ⇄ عربي

Bascule instantanée FR/AR (persistée dans `localStorage`, `<html dir>` bascule en RTL en mode arabe) :
- Toute l'interface (navigation, pied de page, quiz, dashboard, coach, auto-écoles) est traduite
- Les 90 questions, les 9 cours et les 9 thèmes existent en français et en arabe
- Le coach répond dans la langue de l'interface ; la voix et la reconnaissance vocale suivent (FR 🇫🇷 / AR 🇹🇳, sélectionnable séparément)
- Les options de réponse sont mélangées à chaque série (fin du biais « toujours a »)

## 🧱 Stack

Vite 6 · React 18 · TypeScript strict · Tailwind CSS v4 · react-router (HashRouter) · zéro backend, zéro clé API — 100% statique.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # typecheck + build de production → dist/
npm run preview   # sert dist/ sur 0.0.0.0:4173
```

## 🗂️ Structure

```
src/
  data/        questions.ts (90 أسئلة أصلية) · courses.ts (9 دروس) · series.ts (seed 15 سلسلة) · themes.ts · schools.ts
  lib/         coach.ts (cerveau IA) · speech.ts (Web Speech) · storage.ts (progression)
  components/  Layout · Sarra (orchestrateur avatar) · SarraVrm (rendu three.js du VRM) · SarraBadge (monogramme secours) · RoadSign · ThemeIcon
  lib/         visemes.ts (graphe→visemes FR/AR → morphs ARKit/VRM)
  pages/       Home · Cours · CoursDetail · Tests · Quiz · Dashboard · Coach · AutoEcole · NotFound
public/models/ sarra7.vrm — **non commité** (licence « Redistribution_Prohibited »), voir ci-dessous
public/sarra/  version Electron complète de Sarra : index.html + avatar-core/ + audio/ + vendor/ (three, @pixiv/three-vrm) — servie telle quelle dans l'iframe `/coach`
public/img/    hero-code-route.jpg (généré par IA)
```

## 🧊 Sarra — l'avatar VRM (licence du modèle)

L'assistante de l'app est **Sarra**, rendue en 3D à partir du modèle VRM 0.x `sarra7.vrm` (Avaturn).
Ce fichier (7,5 Mo) n'est **pas inclus dans le dépôt** : sa licence (`Redistribution_Prohibited`) n'autorise ni la
redistribution ni la mise en ligne publique du modèle.

Pour l'activer en local :

```bash
# copier le modèle depuis l'archive Hazem (ou le déposer manuellement)
cp /chemin/vers/sarra7.vrm public/models/sarra7.vrm
npm run dev
```

Sans ce fichier, l'app affiche automatiquement un **monogramme animé « S »** à la place du 3D — rien ne casse.
Le dépôt `hazem.rar` à la racine contient le projet d'origine de Sarra (atelier web, moteur facial, lipsync avancé,
version Electron avec Gemini Live — non intégrée ici faute de clé API).

Côté technique :
- Rendu : la **version Electron complète** (`public/sarra/`) est iframe-ifiée dans la page Coach — visage 3D, mic temps réel, lipsync calibré d'origine, le tout en **assets locaux** (import map CDN réécrite vers `public/sarra/vendor/`), mode `?shell=avatar` plein cadre
- **Pont chat ↔ avatar** (postMessage) : l'app envoie la réponse (`sarra:say`) → la page l'énonce avec son pipeline TTS + lipsync ; `sarra:start/end` remontent l'état « parle » ; `sarra:stop` coupe ; `sarra:lang` route la voix FR/AR ; `sarra:ready` signale que le modèle 3D est paré (la salutation attend ce signal — sinon timeout 4,5 s)
- **Patchs locaux du moteur copié** (2 lignes chacune, documentés) : `audio/lipsync.js` gère aussi l'**arabe** (harakat → canaux A/I/U + bilabiales B/M/P + labiodentale F) ; `audio/browser.js` choisit la langue de l'utterance (`ar`/`fr-FR`) selon le script
- Aucune clé API, aucun compte : fonctionne hors-ligne avec Web Speech API (voix installées sur le système)

## ⚠️ Notes de contenu & droits

- Les **questions et les cours sont des rédactions originales** inspirées du programme tunisien — la banque de questions
  elpermis.com n'a pas été recopiée ; les panneaux sont des SVG dessinés pour ce projet, les photos sont des visuels générés par IA.
- Seules les informations factuelles publiées (coordonnées de l'auto-école de Ben Arous, témoignages « Hamdi » 28/30 et
  « Sana », seuil officiel 24/30) sont reprises du site original.
- Le coach IA fonctionne hors-ligne dans le navigateur (moteur d'intentions + Web Speech API) : aucune donnée ne quitte la machine de l'utilisateur.
