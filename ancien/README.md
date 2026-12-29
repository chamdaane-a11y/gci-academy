# 🎓 GCI Academy

> Une plateforme web **interactive** d'apprentissage de la Data Science, où **Python s'exécute directement dans le navigateur** (via Pyodide). Aucune installation, pas de Colab : tu lis, tu codes, tu exécutes, tu progresses.

Conçue comme parcours de remise à niveau basé sur le cours **GCI — Introduction to Data Science** (Université de Tokyo).

![statut](https://img.shields.io/badge/Python-dans%20le%20navigateur-4f8cff) ![statut](https://img.shields.io/badge/0%20installation-Pyodide-7bd2ff)

## ✨ Fonctionnalités

- **11 modules** : Python → NumPy → Pandas → Visualisation → Machine Learning → Évaluation → Feature Engineering → Marketing/Reco → SQL → Projet final.
- **Éditeur de code intégré** : exécution Python réelle (NumPy, Pandas, scikit-learn, Matplotlib) sans rien installer.
- **Exercices auto-corrigés** avec tests, indices et solutions.
- **Suivi de progression** : niveau, XP, série de jours, déblocage progressif des modules (sauvegarde locale).
- **Schémas pédagogiques** : workflow data, DataFrame, train/test, matrice de confusion, etc.
- **100 % statique** : déployable n'importe où (Vercel, Netlify, GitHub Pages).

## 🚀 Lancer en local

```bash
python3 -m http.server 8088
# puis ouvrir http://localhost:8088/index.html
```
ou simplement : `bash lancer.sh`

## 🌐 Déploiement

Site statique → importe ce dépôt sur **Vercel** ou **Netlify** (preset « Other », aucun build). Python se charge depuis le CDN Pyodide.

## 🛠️ Stack

HTML / CSS / JavaScript (vanilla) · [Pyodide](https://pyodide.org) (CPython compilé en WebAssembly).

## 📂 Structure

```
index.html            Application
css/style.css         Thème immersif + schémas
js/progress.js        Suivi XP / niveau / série
js/pyodide-runner.js  Exécution Python (navigateur)
js/app.js             Navigation, exercices, UI
data/curriculum.js    Tout le contenu pédagogique
```

---

Réalisé par **Hamdaane Chitou** — [portfolio](https://hamdaane-chitou.vercel.app).
