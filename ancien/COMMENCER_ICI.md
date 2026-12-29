# 🎓 GCI Academy — ton environnement Data Science

Une application **100 % à toi**, qui tourne sur ta machine. Tu y lis les leçons, tu **écris et exécutes
du Python directement dans la page**, et tu **suis ta progression** (niveau, XP, série de jours, modules complétés).

> Basée sur ton cours **GCI — Introduction to Data Science** (Université de Tokyo).
> Pas de Colab, pas de compte, pas d'installation de librairies : Python tourne **dans ton navigateur**.

---

## ▶️ Comment démarrer (2 façons)

### Option A — le lanceur (le plus simple)
Dans un terminal :
```bash
cd "/home/chitou-hamdaane/mon_portfolio/gci 2026/GCI_Academy"
bash lancer.sh
```
Ton navigateur s'ouvre tout seul sur l'académie. Laisse le terminal ouvert pendant que tu travailles.

### Option B — manuellement
```bash
cd "/home/chitou-hamdaane/mon_portfolio/gci 2026/GCI_Academy"
python3 -m http.server 8088
```
Puis ouvre **http://localhost:8088/index.html** dans ton navigateur.

> ⚠️ Il **faut** passer par le serveur (option A ou B). Si tu ouvres `index.html` par double-clic
> (`file://`), Python ne pourra pas se charger.

---

## 🧠 Comment ça marche

- **Première ouverture** : l'environnement Python (Pyodide) se télécharge une fois (~quelques Mo).
  Sois patient, surtout la 1re fois. Ensuite c'est mis en cache.
- Les modules **NumPy, Pandas, scikit-learn** se chargent **à la demande**, quand tu ouvres le module
  concerné (le premier exercice de ce module peut mettre 1-2 min à charger).
- **▶ Exécuter** : lance ton code, affiche le résultat (et même les graphiques !).
- **✓ Valider** : vérifie ton exercice. Réussi → tu gagnes de l'**XP**.
- **💡 Solution** : si tu bloques, affiche la correction (lis-la, comprends-la, recommence).

---

## 📈 Ta progression

Tout est sauvegardé automatiquement dans ton navigateur (localStorage) :
- **Niveau** & **XP** (chaque exercice rapporte des points)
- **Série 🔥** : nombre de jours consécutifs où tu travailles (reviens chaque jour !)
- **Modules** : chacun se débloque quand tu finis le précédent

> Astuce : travaille **un peu chaque jour** pour faire monter ta série. La régularité, c'est 80 % de la réussite.

---

## 🗺️ Les 11 modules

0. Introduction à la Data Science
1. Python — fondamentaux
2. NumPy — calcul numérique
3. Pandas — manipuler les données
4. Visualisation
5. Machine Learning supervisé
6. Évaluation des modèles
7. Feature Engineering & Ensembles
8. Marketing : CRM & Recommandation
9. SQL & Bases de données
10. 🏆 Projet final

---

## 🤝 Partager l'académie avec tes amis

Comme l'appli est **100 % statique** (et que Python tourne dans le navigateur), tu peux la **mettre en ligne**
et juste envoyer un **lien** à tes amis — ils l'ouvrent, c'est tout (chacun a sa propre progression).

### Option 1 — Netlify Drop (le plus simple, ~1 min, sans compte)
1. Va sur **https://app.netlify.com/drop**
2. **Glisse-dépose le dossier `GCI_Academy`** entier sur la page.
3. Netlify te donne un lien public (ex. `https://gci-academy-hamdaane.netlify.app`) → partage-le ! 🎉

### Option 2 — Vercel (lien plus propre, versionné)
Même principe que ton portfolio : on met `GCI_Academy` dans un dépôt GitHub, puis on l'importe sur Vercel.
Demande-moi et je te prépare le dépôt.

> ⚠️ N'envoie **pas** juste les fichiers par WhatsApp : tes amis devraient lancer un serveur eux-mêmes.
> Le **lien** (Netlify/Vercel) est la bonne façon de partager.

## 🔗 Lien avec ton cours

Cette académie te fait **acquérir les compétences pas à pas**. Une fois un module maîtrisé,
ouvre le notebook correspondant du cours (`../03. Lecture Materials & Homework/...`) et fais ses
« Practice Questions » et son « Homework » : ils te sembleront bien plus faciles.

Bon courage Hamdaane — un module à la fois, et tu deviendras vraiment bon. 🚀
