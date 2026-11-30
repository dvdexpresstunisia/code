# ELPERMIS — Code de la Route Tunisie · Avatar Coach IA

Clone fonctionnel et enrichi de [elpermis.com](https://www.elpermis.com/), construit pour le projet **Avatar Coach** :
même promesse (préparer gratuitement au Code de la Route en Tunisie), plus un **avatar coach IA** conversationnel (voix + texte).

## ✨ Fonctionnalités

| Module | Description |
| --- | --- |
| 🏠 **Accueil** | Hero, statistiques, témoignages, les 4 outils (cours, tests, auto-écoles, coach IA) |
| 📖 **Cours gratuits** | Les 9 axes officiels (صنف ب → قواعد الجولان) rédigés en arabe, avec règles d'or |
| 📝 **Tests & Examens** | 15 séries × 30 questions, chrono 30 min, seuil 24/30, تصحيح وشرح فوري, jauge circulaire + تفصيل حسب المحاور |
| 🎙️ **Coach Amine (Avatar IA)** | Avatar 3D généré par IA (4 expressions), Web Speech API (TTS + reconnaissance vocale FR/AR), cerveau d'intention FR/AR, **analyse réelle des résultats** (localStorage) et plan de révision personnalisé |
| 📊 **Ma progression** | KPI, الأداء حسب المحاور, توصية المدرب, historique des tentatives |
| 🏫 **Auto Écoles** | Annuaire des 24 gouvernorats — Ben Arous vérifiée (Auto École Tahar Bouhcine) |
| 🛣️ **Panneaux SVG** | 15+ panneaux dessinés en SVG inline (Stop, Cédez, limitation, Stop…) |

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
  components/  Layout · Avatar · RoadSign · ThemeIcon
  pages/       Home · Cours · CoursDetail · Tests · Quiz · Dashboard · Coach · AutoEcole · NotFound
public/img/    héro + 4 expressions du Coach générés par IA
```

## ⚠️ Notes de contenu & droits

- Les **questions et les cours sont des rédactions originales** inspirées du programme tunisien — la banque de questions
  elpermis.com n'a pas été recopiée ; les panneaux sont des SVG dessinés pour ce projet, les photos sont des visuels générés par IA.
- Seules les informations factuelles publiées (coordonnées de l'auto-école de Ben Arous, témoignages « Hamdi » 28/30 et
  « Sana », seuil officiel 24/30) sont reprises du site original.
- Le coach IA fonctionne hors-ligne dans le navigateur (moteur d'intentions + Web Speech API) : aucune donnée ne quitte la machine de l'utilisateur.
