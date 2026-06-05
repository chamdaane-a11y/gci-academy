/* =====================================================
   curriculum.js — Contenu du parcours GCI Academy
   Types de blocs : md | demo | exercise
   exercise : { id, prompt, starter, solution, test, xp, packages }
   Le `test` s'exécute après le code de l'élève (mêmes variables).
===================================================== */
const CURRICULUM = [

/* ===================== MODULE 0 ===================== */
{
  id: "m0", icon: "🌍", title: "Introduction à la Data Science",
  desc: "Le vocabulaire et le workflow d'un projet data. Pose les bases mentales.",
  lessons: [
    { id: "m0l1", title: "C'est quoi la Data Science ?", icon: "🧭", blocks: [
      { type: "md", html: `
        <h2>Transformer des données en décisions</h2>
        <p>La data science consiste à <strong>transformer des données brutes en décisions utiles</strong>.</p>
        <p>Exemple : une clinique a 5 000 patients (âge, tension, diagnostic, durée de séjour). Question :
        <em>quels patients risquent de rester longtemps en soins intensifs ?</em> → on explore, on trouve des motifs,
        on construit un modèle qui prédit le risque.</p>
        <div class="callout">Tu fais déjà ça dans ton portfolio (analyse clientèle, données cliniques). Ici tu acquiers les vraies compétences derrière.</div>` },
      { type: "md", html: `
        <h2>Le workflow (à connaître par cœur)</h2>
        <div class="diagram"><div class="dg-title">Le cycle d'un projet data</div>
          <div class="flow">
            <div class="node"><div class="n-ic">❓</div><div class="n-t">Question</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">📥</div><div class="n-t">Données</div></div><div class="arrow">→</div>
            <div class="node hi"><div class="n-ic">🧹</div><div class="n-t">Nettoyage</div><div class="n-s">~80%</div></div><div class="arrow">→</div>
            <div class="node hi"><div class="n-ic">🔍</div><div class="n-t">Exploration</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">🤖</div><div class="n-t">Modèle</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">🎯</div><div class="n-t">Évaluation</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">🗣️</div><div class="n-t">Communiquer</div></div>
          </div>
        </div>
        <ol>
          <li><strong>Question</strong> — quelle décision veut-on éclairer ?</li>
          <li><strong>Données</strong> — charger les données</li>
          <li><strong>Nettoyage</strong> — corriger erreurs & valeurs manquantes <em>(≈ 80% du temps !)</em></li>
          <li><strong>Exploration</strong> — comprendre, visualiser</li>
          <li><strong>Modélisation</strong> — entraîner un modèle</li>
          <li><strong>Évaluation</strong> — est-il bon et fiable ?</li>
          <li><strong>Communication</strong> — expliquer simplement</li>
        </ol>
        <div class="callout warn">Surprise du débutant : le glamour du « machine learning » ≈ 10% du travail. Le reste, c'est nettoyer et comprendre. D'où l'importance de Pandas.</div>` },
    ]},
    { id: "m0l2", title: "Le vocabulaire minimum", icon: "📖", blocks: [
      { type: "md", html: `
        <h2>Les mots à connaître</h2>
        <table>
          <tr><th>Terme</th><th>En clair</th></tr>
          <tr><td><code>Dataset</code></td><td>Un jeu de données (tableau : lignes = observations, colonnes = caractéristiques)</td></tr>
          <tr><td><code>Feature</code></td><td>Une colonne d'entrée (ex : âge, tension)</td></tr>
          <tr><td><code>Target</code></td><td>La colonne à prédire (ex : durée de séjour)</td></tr>
          <tr><td><code>Modèle</code></td><td>Une « formule » apprise sur les données pour prédire</td></tr>
          <tr><td><code>Supervisé</code></td><td>On a des exemples avec la bonne réponse</td></tr>
          <tr><td><code>Non supervisé</code></td><td>Pas de réponse connue, on cherche des regroupements</td></tr>
        </table>
        <p>Pas besoin de mémoriser maintenant : ces mots reviendront et s'ancreront naturellement. Marque cette leçon comme lue et passons au code !</p>` },
    ]},
  ],
},

/* ===================== MODULE 1 — PYTHON ===================== */
{
  id: "m1", icon: "🐍", title: "Python — les fondamentaux",
  desc: "Variables, conditions, boucles, structures de données et fonctions. Le socle de tout.",
  lessons: [
    { id: "m1l1", title: "Variables & f-strings", icon: "📦", blocks: [
      { type: "md", html: `<h2>Une variable = une boîte nommée</h2><p><code>=</code> signifie « range dans ». Les <strong>f-strings</strong> assemblent du texte proprement.</p>
        <div class="diagram"><div class="dg-title">Chaque variable range une valeur d'un certain type</div>
          <div class="boxes">
            <div class="boxrow"><div class="bx">'Hamdaane'</div><div class="bx-label">nom</div><div class="bx-type">str</div></div>
            <div class="boxrow"><div class="bx">22</div><div class="bx-label">age</div><div class="bx-type">int</div></div>
            <div class="boxrow"><div class="bx">1.75</div><div class="bx-label">taille</div><div class="bx-type">float</div></div>
            <div class="boxrow"><div class="bx">True</div><div class="bx-label">etudiant</div><div class="bx-type">bool</div></div>
          </div>
        </div>` },
      { type: "demo", code:
`nom = "Hamdaane"
age = 22
taille = 1.75
print(nom, "a", age, "ans")
print(f"{nom} mesure {taille} m")
print("type de age :", type(age))` },
      { type: "exercise", id: "m1e1", xp: 20,
        prompt: "Crée <code>nom = 'Hamdaane'</code>, <code>age = 22</code>, puis une variable <code>phrase</code> qui vaut exactement « Hamdaane a 22 ans » grâce à une f-string.",
        starter: `nom = "Hamdaane"\nage = 22\nphrase = \nprint(phrase)`,
        solution: `nom = "Hamdaane"\nage = 22\nphrase = f"{nom} a {age} ans"\nprint(phrase)`,
        test: `assert phrase == "Hamdaane a 22 ans", "phrase doit valoir 'Hamdaane a 22 ans'"` },
    ]},
    { id: "m1l2", title: "Opérateurs & modulo", icon: "➗", blocks: [
      { type: "md", html: `<h2>Calculs</h2><p>Le <strong>modulo <code>%</code></strong> donne le reste d'une division. <code>n % 2 == 0</code> ⟺ n est pair.</p>` },
      { type: "demo", code:
`a, b = 17, 5
print("division     ", a / b)
print("entière      ", a // b)
print("modulo (reste)", a % b)
print("puissance    ", a ** b)` },
      { type: "exercise", id: "m1e2", xp: 20,
        prompt: "Calcule le reste de la division de 2026 par 7 et range-le dans <code>reste</code>.",
        starter: `reste = \nprint(reste)`,
        solution: `reste = 2026 % 7\nprint(reste)`,
        test: `assert reste == 3, f"attendu 3, obtenu {reste}"` },
      { type: "exercise", id: "m1e3", xp: 25,
        prompt: "Écris une fonction <code>est_pair(n)</code> qui renvoie <code>True</code> si n est pair, sinon <code>False</code>.",
        starter: `def est_pair(n):\n    pass`,
        solution: `def est_pair(n):\n    return n % 2 == 0`,
        test: `assert est_pair(10) is True\nassert est_pair(7) is False\nassert est_pair(0) is True` },
    ]},
    { id: "m1l3", title: "Chaînes de caractères", icon: "🔤", blocks: [
      { type: "md", html: `<h2>Manipuler du texte</h2><div class="callout warn">On compte à partir de <strong>0</strong> : le 1er caractère est à l'indice <code>0</code>.</div>` },
      { type: "demo", code:
`t = "Data Science"
print(len(t), t.upper(), t[0], t[-1], t[0:4])
print("hamdaane.chitou@gmail.com".split("@"))` },
      { type: "exercise", id: "m1e4", xp: 20,
        prompt: "À partir de <code>email = 'hamdaane.chitou@gmail.com'</code>, extrais le domaine (<code>'gmail.com'</code>) dans une variable <code>domaine</code> avec <code>.split('@')</code>.",
        starter: `email = "hamdaane.chitou@gmail.com"\ndomaine = \nprint(domaine)`,
        solution: `email = "hamdaane.chitou@gmail.com"\ndomaine = email.split("@")[1]\nprint(domaine)`,
        test: `assert domaine == "gmail.com", f"obtenu {domaine!r}"` },
    ]},
    { id: "m1l4", title: "Conditions (if/elif/else)", icon: "🔀", blocks: [
      { type: "md", html: `<h2>Décider</h2><div class="callout warn">L'<strong>indentation</strong> (4 espaces) définit les blocs. Sois rigoureux.</div>` },
      { type: "exercise", id: "m1e5", xp: 30,
        prompt: "Écris <code>fizzbuzz(n)</code> qui renvoie la chaîne <code>'FizzBuzz'</code> si n divisible par 15, <code>'Fizz'</code> si par 3, <code>'Buzz'</code> si par 5, sinon <code>str(n)</code>.",
        starter: `def fizzbuzz(n):\n    pass`,
        solution: `def fizzbuzz(n):\n    if n % 15 == 0: return "FizzBuzz"\n    if n % 3 == 0:  return "Fizz"\n    if n % 5 == 0:  return "Buzz"\n    return str(n)`,
        test: `assert fizzbuzz(15) == "FizzBuzz"\nassert fizzbuzz(9) == "Fizz"\nassert fizzbuzz(10) == "Buzz"\nassert fizzbuzz(7) == "7"` },
    ]},
    { id: "m1l5", title: "Boucles (for/while)", icon: "🔁", blocks: [
      { type: "demo", code:
`for i in range(1, 6):
    print(i, end=" ")
print()
total = 0
for n in range(1, 101):
    total += n
print("somme 1..100 =", total)` },
      { type: "exercise", id: "m1e6", xp: 25,
        prompt: "Construis la liste <code>pairs</code> contenant les nombres pairs de 2 à 20 inclus (avec une boucle ou range).",
        starter: `pairs = []\n# remplis pairs\nprint(pairs)`,
        solution: `pairs = []\nfor n in range(2, 21, 2):\n    pairs.append(n)\nprint(pairs)`,
        test: `assert pairs == [2,4,6,8,10,12,14,16,18,20], f"obtenu {pairs}"` },
    ]},
    { id: "m1l6", title: "Listes & dictionnaires", icon: "🗂️", blocks: [
      { type: "md", html: `<h2>Les structures clés</h2><p>Pandas s'appuie dessus. <strong>Liste</strong> = ordonnée et modifiable. <strong>Dictionnaire</strong> = paires clé→valeur.</p>
        <div class="diagram"><div class="dg-title">Liste (accès par position) vs Dictionnaire (accès par clé)</div>
          <div style="display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start">
            <div><div style="text-align:center;color:var(--accent-2);font-weight:700;margin-bottom:8px">Liste</div>
              <div class="boxes">
                <div class="boxrow"><div class="bx">12</div><div class="bx-label">[0]</div></div>
                <div class="boxrow"><div class="bx">15</div><div class="bx-label">[1]</div></div>
                <div class="boxrow"><div class="bx">8</div><div class="bx-label">[2]</div></div>
              </div>
            </div>
            <div><div style="text-align:center;color:var(--accent-2);font-weight:700;margin-bottom:8px">Dictionnaire</div>
              <table class="df"><tbody>
                <tr><th>'nom'</th><td>Hamdaane</td></tr>
                <tr><th>'age'</th><td>22</td></tr>
                <tr><th>'ville'</th><td>Cotonou</td></tr>
              </tbody></table>
            </div>
          </div>
        </div>` },
      { type: "demo", code:
`notes = [12, 15, 8, 19]
notes.append(10)
print("moyenne:", sum(notes)/len(notes))
etu = {"nom": "Hamdaane", "age": 22}
etu["ville"] = "Cotonou"
for k, v in etu.items():
    print(k, "=>", v)` },
      { type: "exercise", id: "m1e7", xp: 30,
        prompt: "Compte les occurrences de chaque mot dans <code>mots</code> et range le résultat dans un dictionnaire <code>compte</code>.",
        starter: `mots = ["chat","chien","chat","oiseau","chien","chat"]\ncompte = {}\n# ...\nprint(compte)`,
        solution: `mots = ["chat","chien","chat","oiseau","chien","chat"]\ncompte = {}\nfor m in mots:\n    compte[m] = compte.get(m, 0) + 1\nprint(compte)`,
        test: `assert compte == {"chat":3,"chien":2,"oiseau":1}, f"obtenu {compte}"` },
    ]},
    { id: "m1l7", title: "Fonctions", icon: "⚙️", blocks: [
      { type: "md", html: `<h2>Réutiliser du code</h2><p><code>def</code> définit, <code>return</code> renvoie. Une bonne fonction fait <strong>une seule chose</strong>.</p>` },
      { type: "exercise", id: "m1e8", xp: 30,
        prompt: "Écris <code>compter_voyelles(texte)</code> qui renvoie le nombre de voyelles (a, e, i, o, u, y), insensible à la casse.",
        starter: `def compter_voyelles(texte):\n    pass`,
        solution: `def compter_voyelles(texte):\n    return sum(1 for c in texte.lower() if c in "aeiouy")`,
        test: `assert compter_voyelles("Data Science") == 5\nassert compter_voyelles("banana") == 3\nassert compter_voyelles("xyz") == 1` },
    ]},
  ],
},

/* ===================== MODULE 2 — NUMPY ===================== */
{
  id: "m2", icon: "🔢", title: "NumPy — calcul numérique",
  desc: "Manipuler des tableaux de nombres rapidement, sans boucles. Base du calcul scientifique.",
  lessons: [
    { id: "m2l1", title: "Tableaux NumPy", icon: "📐", blocks: [
      { type: "md", html: `<h2>Pourquoi NumPy ?</h2><p>Un <code>array</code> NumPy permet de calculer sur des milliers de nombres d'un coup (vectorisation), bien plus vite qu'une boucle Python.</p>` },
      { type: "demo", packages: ["numpy"], code:
`import numpy as np
arr = np.array([1, 2, 3, 4, 5])
print("array :", arr)
print("moyenne:", arr.mean())
print("somme  :", arr.sum())
print("au carré:", arr ** 2)` },
      { type: "exercise", id: "m2e1", xp: 25, packages: ["numpy"],
        prompt: "Crée <code>arr = np.array([10, 20, 30, 40])</code> puis calcule sa moyenne dans <code>moyenne</code>.",
        starter: `import numpy as np\narr = \nmoyenne = \nprint(moyenne)`,
        solution: `import numpy as np\narr = np.array([10, 20, 30, 40])\nmoyenne = arr.mean()\nprint(moyenne)`,
        test: `assert float(moyenne) == 25.0, f"obtenu {moyenne}"` },
    ]},
    { id: "m2l2", title: "Filtrer & vectoriser", icon: "🎯", blocks: [
      { type: "md", html: `<h2>Le masque booléen</h2><p><code>a[a % 2 == 0]</code> garde seulement les éléments pairs. Aucune boucle !</p>
        <div class="diagram"><div class="dg-title">Comment fonctionne un masque booléen</div>
          <div style="font-family:var(--mono);font-size:14px;display:flex;flex-direction:column;gap:9px;align-items:center;line-height:1.4">
            <div>a&nbsp;= [&nbsp;1&nbsp;&nbsp;2&nbsp;&nbsp;3&nbsp;&nbsp;4&nbsp;&nbsp;5&nbsp;&nbsp;6&nbsp;]</div>
            <div>a%2==0 → [&nbsp;<span style="color:var(--red)">F</span>&nbsp;&nbsp;<span style="color:var(--green)">T</span>&nbsp;&nbsp;<span style="color:var(--red)">F</span>&nbsp;&nbsp;<span style="color:var(--green)">T</span>&nbsp;&nbsp;<span style="color:var(--red)">F</span>&nbsp;&nbsp;<span style="color:var(--green)">T</span>&nbsp;]</div>
            <div style="color:var(--accent)">↓ on ne garde que les T (True)</div>
            <div>a[masque] = [&nbsp;<span style="color:var(--green);font-weight:700">2&nbsp;&nbsp;4&nbsp;&nbsp;6</span>&nbsp;]</div>
          </div>
        </div>` },
      { type: "demo", packages: ["numpy"], code:
`import numpy as np
a = np.arange(1, 11)        # 1..10
print(a)
print("pairs :", a[a % 2 == 0])
print("> 5   :", a[a > 5])` },
      { type: "exercise", id: "m2e2", xp: 30, packages: ["numpy"],
        prompt: "À partir de <code>a = np.arange(1, 21)</code>, crée <code>gros = a[a > 10]</code> (les éléments strictement supérieurs à 10).",
        starter: `import numpy as np\na = np.arange(1, 21)\ngros = \nprint(gros)`,
        solution: `import numpy as np\na = np.arange(1, 21)\ngros = a[a > 10]\nprint(gros)`,
        test: `assert list(gros) == list(range(11, 21)), f"obtenu {list(gros)}"` },
    ]},
  ],
},

/* ===================== MODULE 3 — PANDAS ===================== */
{
  id: "m3", icon: "🐼", title: "Pandas — manipuler les données",
  desc: "Charger, filtrer, grouper des tableaux de données réelles. Le couteau suisse du data scientist.",
  lessons: [
    { id: "m3l1", title: "DataFrame : le tableau", icon: "📋", blocks: [
      { type: "md", html: `<h2>Le DataFrame</h2><p>Un <code>DataFrame</code> = un tableau (comme Excel) : des colonnes nommées, des lignes. C'est l'objet central de Pandas.</p>
        <div class="diagram"><div class="dg-title">Anatomie d'un DataFrame</div>
          <table class="df">
            <thead><tr><th>index</th><th>nom</th><th>age</th><th>ville</th></tr></thead>
            <tbody>
              <tr><th>0</th><td>Ali</td><td>22</td><td>Cotonou</td></tr>
              <tr><th>1</th><td>Bea</td><td>35</td><td>Porto-Novo</td></tr>
              <tr><th>2</th><td>Cyr</td><td>28</td><td>Cotonou</td></tr>
            </tbody>
          </table>
          <div class="df-legend">
            <span><i style="background:rgba(79,140,255,.5)"></i> en-tête bleu = nom de colonne (feature)</span>
            <span><i style="background:rgba(255,255,255,.2)"></i> colonne grise = index (étiquette de ligne)</span>
          </div>
        </div>` },
      { type: "demo", packages: ["pandas"], code:
`import pandas as pd
df = pd.DataFrame({
    "nom": ["Ali", "Bea", "Cyr", "Dan"],
    "age": [22, 35, 28, 41],
    "ville": ["Cotonou", "Porto-Novo", "Cotonou", "Parakou"],
})
print(df)
print("\\nÂge moyen :", df["age"].mean())
print(df.describe())` },
      { type: "exercise", id: "m3e1", xp: 30, packages: ["pandas"],
        prompt: "Le DataFrame <code>df</code> est fourni. Calcule l'âge <strong>maximum</strong> de la colonne <code>age</code> dans <code>age_max</code>.",
        starter: `import pandas as pd\ndf = pd.DataFrame({"age":[22,35,28,41]})\nage_max = \nprint(age_max)`,
        solution: `import pandas as pd\ndf = pd.DataFrame({"age":[22,35,28,41]})\nage_max = df["age"].max()\nprint(age_max)`,
        test: `assert int(age_max) == 41, f"obtenu {age_max}"` },
    ]},
    { id: "m3l2", title: "Filtrer & grouper", icon: "🔎", blocks: [
      { type: "md", html: `<h2>Sélectionner des lignes</h2><p><code>df[df["age"] > 30]</code> garde les lignes où l'âge dépasse 30. <code>groupby</code> agrège par catégorie.</p>` },
      { type: "demo", packages: ["pandas"], code:
`import pandas as pd
df = pd.DataFrame({
    "ville": ["Cotonou","Porto-Novo","Cotonou","Parakou"],
    "ventes": [100, 80, 120, 50],
})
print(df[df["ventes"] > 90])
print("\\nVentes par ville :")
print(df.groupby("ville")["ventes"].sum())` },
      { type: "exercise", id: "m3e2", xp: 35, packages: ["pandas"],
        prompt: "Garde uniquement les lignes où <code>ventes >= 100</code> dans un DataFrame <code>top</code>. (Combien de lignes ? Vérifie avec <code>len(top)</code>.)",
        starter: `import pandas as pd\ndf = pd.DataFrame({"ville":["A","B","C","D"],"ventes":[100,80,120,50]})\ntop = \nprint(top)`,
        solution: `import pandas as pd\ndf = pd.DataFrame({"ville":["A","B","C","D"],"ventes":[100,80,120,50]})\ntop = df[df["ventes"] >= 100]\nprint(top)`,
        test: `assert len(top) == 2, f"attendu 2 lignes, obtenu {len(top)}"\nassert set(top["ventes"]) == {100,120}` },
    ]},
  ],
},

/* ===================== MODULE 4 — VISUALISATION ===================== */
{
  id: "m4", icon: "📊", title: "Visualisation des données",
  desc: "Créer des graphiques clairs avec Matplotlib pour comprendre et raconter les données.",
  lessons: [
    { id: "m4l1", title: "Premiers graphiques", icon: "📈", blocks: [
      { type: "md", html: `<h2>Un graphique vaut mille chiffres</h2><p>Exécute la démo : un graphique apparaît sous le code (oui, dans ton navigateur !).</p>` },
      { type: "demo", packages: ["numpy", "matplotlib"], code:
`import numpy as np
import matplotlib.pyplot as plt
x = np.linspace(0, 10, 100)
plt.figure(figsize=(6,3))
plt.plot(x, np.sin(x), label="sin")
plt.plot(x, np.cos(x), label="cos")
plt.title("Sinus et cosinus")
plt.legend(); plt.grid(True)
plt.show()` },
      { type: "exercise", id: "m4e1", xp: 30, packages: ["numpy"],
        prompt: "Calcule la moyenne de <code>ventes = np.array([120, 90, 150, 130, 110])</code> dans <code>moy</code> (on tracera ensuite). ",
        starter: `import numpy as np\nventes = np.array([120, 90, 150, 130, 110])\nmoy = \nprint(moy)`,
        solution: `import numpy as np\nventes = np.array([120, 90, 150, 130, 110])\nmoy = ventes.mean()\nprint(moy)`,
        test: `assert float(moy) == 120.0, f"obtenu {moy}"` },
      { type: "md", html: `<div class="callout">Bonus : modifie la démo plus haut pour tracer un <strong>bar chart</strong> de <code>ventes</code> avec <code>plt.bar(range(5), [120,90,150,130,110])</code>.</div>` },
    ]},
  ],
},

/* ===================== MODULE 5 — MACHINE LEARNING ===================== */
{
  id: "m5", icon: "🤖", title: "Machine Learning supervisé",
  desc: "Entraîner un premier modèle qui prédit, et mesurer sa précision avec scikit-learn.",
  lessons: [
    { id: "m5l1", title: "Ton premier modèle", icon: "🎓", blocks: [
      { type: "md", html: `<h2>Apprendre à partir d'exemples</h2><p>On donne au modèle des <strong>features</strong> (X) et la <strong>target</strong> (y). Il apprend la relation, puis prédit sur de nouvelles données. Le 1er chargement de scikit-learn peut prendre 1-2 min (patience).</p>
        <div class="diagram"><div class="dg-title">On coupe les données : entraîner ≠ tester</div>
          <div class="split"><div class="tr" style="flex:0 0 70%">Train · 70%</div><div class="te" style="flex:0 0 30%">Test · 30%</div></div>
          <div class="split-cap"><span>⚙️ le modèle apprend ici</span><span>🎯 on le juge ici (données jamais vues)</span></div>
        </div>
        <div class="diagram"><div class="dg-title">Le pipeline d'un modèle</div>
          <div class="flow">
            <div class="node"><div class="n-ic">📊</div><div class="n-t">X, y</div><div class="n-s">données</div></div><div class="arrow">→</div>
            <div class="node hi"><div class="n-ic">🧠</div><div class="n-t">.fit()</div><div class="n-s">apprendre</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">🔮</div><div class="n-t">.predict()</div><div class="n-s">prédire</div></div><div class="arrow">→</div>
            <div class="node"><div class="n-ic">📏</div><div class="n-t">score</div><div class="n-s">évaluer</div></div>
          </div>
        </div>` },
      { type: "demo", packages: ["scikit-learn", "numpy"], code:
`from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
model = LogisticRegression(max_iter=500).fit(Xtr, ytr)
pred = model.predict(Xte)
print("Précision :", round(accuracy_score(yte, pred), 3))` },
      { type: "exercise", id: "m5e1", xp: 40, packages: ["scikit-learn", "numpy"],
        prompt: "Entraîne un modèle sur Iris et range sa précision (sur le jeu de test) dans <code>acc</code>. Objectif : <code>acc &gt; 0.8</code>.",
        starter: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
# entraîne le modèle et calcule acc
acc = \nprint(acc)`,
        solution: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
model = LogisticRegression(max_iter=500).fit(Xtr, ytr)
acc = accuracy_score(yte, model.predict(Xte))
print(acc)`,
        test: `assert acc > 0.8, f"précision trop basse : {acc}"` },
    ]},
  ],
},

/* ===================== MODULE 6 — ÉVALUATION ===================== */
{
  id: "m6", icon: "🎯", title: "Évaluation des modèles",
  desc: "Matrice de confusion, accuracy, précision, rappel : mesurer vraiment la qualité d'un modèle.",
  lessons: [
    { id: "m6l1", title: "Au-delà de l'accuracy", icon: "📏", blocks: [
      { type: "md", html: `
        <h2>La matrice de confusion</h2>
        <p>Pour un classifieur binaire on compte : <strong>VP</strong> (vrais positifs), <strong>VN</strong>, <strong>FP</strong> (fausses alertes), <strong>FN</strong> (ratés).</p>
        <div class="diagram"><div class="dg-title">La matrice de confusion</div>
          <div class="confusion">
            <div class="cell lab"></div>
            <div class="cell lab">Prédit : Oui</div>
            <div class="cell lab">Prédit : Non</div>
            <div class="cell lab">Réel&nbsp;: Oui</div>
            <div class="cell vp"><b>VP</b><small>bien détecté</small></div>
            <div class="cell fn"><b>FN</b><small>raté</small></div>
            <div class="cell lab">Réel&nbsp;: Non</div>
            <div class="cell fp"><b>FP</b><small>fausse alerte</small></div>
            <div class="cell vn"><b>VN</b><small>bien rejeté</small></div>
          </div>
        </div>
        <ul>
          <li><strong>Accuracy</strong> = (VP+VN) / total</li>
          <li><strong>Précision</strong> = VP / (VP+FP) — « quand je dis oui, ai-je raison ? »</li>
          <li><strong>Rappel</strong> = VP / (VP+FN) — « est-ce que j'attrape tous les vrais oui ? »</li>
        </ul>
        <div class="callout warn">Sur données déséquilibrées, l'accuracy ment. Précision & rappel sont indispensables.</div>` },
      { type: "exercise", id: "m6e1", xp: 35,
        prompt: "On a VP=40, VN=30, FP=10, FN=20. Calcule l'accuracy dans <code>accuracy</code> (arrondie à 2 décimales avec <code>round(x, 2)</code>).",
        starter: `VP, VN, FP, FN = 40, 30, 10, 20\naccuracy = \nprint(accuracy)`,
        solution: `VP, VN, FP, FN = 40, 30, 10, 20\naccuracy = round((VP + VN) / (VP + VN + FP + FN), 2)\nprint(accuracy)`,
        test: `assert accuracy == 0.7, f"obtenu {accuracy}"` },
      { type: "exercise", id: "m6e2", xp: 35,
        prompt: "Avec les mêmes valeurs, calcule le <strong>rappel</strong> = VP/(VP+FN) dans <code>rappel</code> (arrondi à 2 décimales).",
        starter: `VP, FN = 40, 20\nrappel = \nprint(rappel)`,
        solution: `VP, FN = 40, 20\nrappel = round(VP / (VP + FN), 2)\nprint(rappel)`,
        test: `assert rappel == 0.67, f"obtenu {rappel}"` },
    ]},
  ],
},

/* ===================== MODULE 7 — FEATURE ENGINEERING ===================== */
{
  id: "m7", icon: "🧪", title: "Feature Engineering & Ensembles",
  desc: "Créer de meilleures variables et utiliser des modèles puissants (Random Forest).",
  lessons: [
    { id: "m7l1", title: "Créer de bonnes variables", icon: "🛠️", blocks: [
      { type: "md", html: `<h2>De meilleures features = meilleur modèle</h2><p>Souvent, transformer les données (créer un ratio, extraire le mois d'une date, regrouper des catégories) améliore plus le résultat que changer de modèle.</p>
        <div class="diagram"><div class="dg-title">Le bon équilibre : ni trop simple, ni trop complexe</div>
          <div class="flow">
            <div class="node"><div class="n-ic">📉</div><div class="n-t">Sous-apprentissage</div><div class="n-s">trop simple</div></div>
            <div class="node hi"><div class="n-ic">✅</div><div class="n-t">Bon modèle</div><div class="n-s">généralise bien</div></div>
            <div class="node"><div class="n-ic">🌀</div><div class="n-t">Sur-apprentissage</div><div class="n-s">apprend par cœur</div></div>
          </div>
          <p style="text-align:center;color:var(--muted);font-size:12.5px;margin-top:10px">Sur-apprentissage = parfait à l'entraînement mais mauvais sur de nouvelles données. On vise le milieu.</p>
        </div>` },
      { type: "demo", packages: ["pandas"], code:
`import pandas as pd
df = pd.DataFrame({"prix":[100,200,50], "quantite":[2,1,4]})
df["total"] = df["prix"] * df["quantite"]      # nouvelle feature
df["cher"] = (df["prix"] > 100).astype(int)    # feature binaire
print(df)` },
      { type: "exercise", id: "m7e1", xp: 35, packages: ["pandas"],
        prompt: "Ajoute une colonne <code>total</code> = <code>prix * quantite</code> au DataFrame <code>df</code>. (Vérifie la somme de la colonne.)",
        starter: `import pandas as pd\ndf = pd.DataFrame({"prix":[100,200,50],"quantite":[2,1,4]})\n# ajoute df["total"]\nprint(df)`,
        solution: `import pandas as pd\ndf = pd.DataFrame({"prix":[100,200,50],"quantite":[2,1,4]})\ndf["total"] = df["prix"] * df["quantite"]\nprint(df)`,
        test: `assert "total" in df.columns, "colonne total manquante"\nassert int(df["total"].sum()) == 600, f"somme={int(df['total'].sum())}"` },
    ]},
  ],
},

/* ===================== MODULE 8 — MARKETING / RECO ===================== */
{
  id: "m8", icon: "🛒", title: "Marketing : CRM & Recommandation",
  desc: "Analyser le comportement client, segmenter, et recommander des produits.",
  lessons: [
    { id: "m8l1", title: "Analyse client de base", icon: "👥", blocks: [
      { type: "md", html: `<h2>Comprendre ses clients</h2><p>En marketing data, on agrège les achats par client pour mesurer la valeur (combien il dépense), la fréquence, la récence (modèle <strong>RFM</strong>).</p>` },
      { type: "demo", packages: ["pandas"], code:
`import pandas as pd
achats = pd.DataFrame({
    "client": ["A","B","A","C","B","A"],
    "montant": [50, 30, 20, 100, 40, 10],
})
ca = achats.groupby("client")["montant"].sum().sort_values(ascending=False)
print("Chiffre d'affaires par client :")
print(ca)` },
      { type: "exercise", id: "m8e1", xp: 35, packages: ["pandas"],
        prompt: "Calcule le total dépensé par chaque client dans une Series <code>ca</code> (groupby + sum). Quel est le total du client A ?",
        starter: `import pandas as pd\nachats = pd.DataFrame({"client":["A","B","A","C","B","A"],"montant":[50,30,20,100,40,10]})\nca = \nprint(ca)`,
        solution: `import pandas as pd\nachats = pd.DataFrame({"client":["A","B","A","C","B","A"],"montant":[50,30,20,100,40,10]})\nca = achats.groupby("client")["montant"].sum()\nprint(ca)`,
        test: `assert int(ca["A"]) == 80, f"A doit être 80, obtenu {int(ca['A'])}"` },
    ]},
  ],
},

/* ===================== MODULE 9 — SQL ===================== */
{
  id: "m9", icon: "🗄️", title: "SQL & Bases de données",
  desc: "Interroger une base de données avec SQL — directement en Python via sqlite3.",
  lessons: [
    { id: "m9l1", title: "Premières requêtes SQL", icon: "💾", blocks: [
      { type: "md", html: `<h2>SQL : parler aux bases de données</h2><p><code>SELECT colonnes FROM table WHERE condition</code> est la requête de base. On utilise <code>sqlite3</code>, inclus dans Python (rien à installer).</p>
        <div class="diagram"><div class="dg-title">Anatomie d'une requête SQL</div>
          <div style="font-family:var(--mono);font-size:15px;text-align:center;line-height:2.1">
            <span style="color:#7bd2ff;font-weight:700">SELECT</span> <span style="color:#f5c451">nom, note</span>
            <span style="color:#7bd2ff;font-weight:700">FROM</span> <span style="color:#9b6bff">etudiants</span>
            <span style="color:#7bd2ff;font-weight:700">WHERE</span> <span style="color:#4ade80">note &gt;= 15</span>
          </div>
          <div class="df-legend" style="margin-top:12px">
            <span><i style="background:#7bd2ff"></i> mots-clés</span>
            <span><i style="background:#f5c451"></i> colonnes affichées</span>
            <span><i style="background:#9b6bff"></i> table</span>
            <span><i style="background:#4ade80"></i> filtre</span>
          </div>
        </div>` },
      { type: "demo", code:
`import sqlite3
con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.execute("CREATE TABLE etudiants (nom TEXT, note INTEGER)")
cur.executemany("INSERT INTO etudiants VALUES (?,?)",
                [("Ali",14),("Bea",18),("Cyr",9),("Dan",16)])
con.commit()
for row in cur.execute("SELECT nom, note FROM etudiants WHERE note >= 15 ORDER BY note DESC"):
    print(row)` },
      { type: "exercise", id: "m9e1", xp: 40,
        prompt: "Écris dans <code>requete</code> une requête SQL qui sélectionne les noms des étudiants ayant une note <strong>strictement supérieure à 12</strong>. (Le code d'exécution est fourni.)",
        starter: `import sqlite3
con = sqlite3.connect(":memory:"); cur = con.cursor()
cur.execute("CREATE TABLE etudiants (nom TEXT, note INTEGER)")
cur.executemany("INSERT INTO etudiants VALUES (?,?)", [("Ali",14),("Bea",18),("Cyr",9),("Dan",16)])
con.commit()
requete = "SELECT nom FROM etudiants WHERE ..."   # complète
resultat = [r[0] for r in cur.execute(requete)]
print(resultat)`,
        solution: `import sqlite3
con = sqlite3.connect(":memory:"); cur = con.cursor()
cur.execute("CREATE TABLE etudiants (nom TEXT, note INTEGER)")
cur.executemany("INSERT INTO etudiants VALUES (?,?)", [("Ali",14),("Bea",18),("Cyr",9),("Dan",16)])
con.commit()
requete = "SELECT nom FROM etudiants WHERE note > 12"
resultat = [r[0] for r in cur.execute(requete)]
print(resultat)`,
        test: `assert sorted(resultat) == ["Ali","Bea","Dan"], f"obtenu {resultat}"` },
    ]},
  ],
},

/* ===================== MODULE 10 — PROJET FINAL ===================== */
{
  id: "m10", icon: "🏆", title: "Projet final",
  desc: "Mener un projet data complet de A à Z, comme un vrai data scientist.",
  lessons: [
    { id: "m10l1", title: "Ton projet de synthèse", icon: "🚀", blocks: [
      { type: "md", html: `
        <h2>Mets tout en pratique</h2>
        <p>Choisis un jeu de données qui t'intéresse (par ex. celui de la <strong>Compétition GCI</strong> dans le dossier du cours, ou un dataset Kaggle) et applique le <strong>workflow complet</strong> :</p>
        <ol>
          <li><strong>Question</strong> claire (que veux-tu prédire / comprendre ?)</li>
          <li><strong>Charger</strong> les données (Pandas)</li>
          <li><strong>Nettoyer</strong> (valeurs manquantes, types)</li>
          <li><strong>Explorer + visualiser</strong> (Matplotlib)</li>
          <li><strong>Feature engineering</strong></li>
          <li><strong>Modéliser</strong> (scikit-learn)</li>
          <li><strong>Évaluer</strong> (accuracy, précision, rappel)</li>
          <li><strong>Conclure</strong> en 3 phrases compréhensibles par un non-technicien</li>
        </ol>
        <div class="callout">🎯 Objectif bonus : transforme ce projet en une vraie entrée de ton <strong>portfolio</strong> ! On pourra le mettre en ligne ensemble.</div>
        <h3>Mini-défi pour valider ce module</h3>
        <p>Dans le bac à sable ci-dessous, charge le dataset <em>diabetes</em> de scikit-learn et affiche le nombre de lignes et de colonnes.</p>` },
      { type: "exercise", id: "m10e1", xp: 50, packages: ["scikit-learn", "numpy"],
        prompt: "Charge <code>load_diabetes</code> et range le nombre de lignes (échantillons) dans <code>n_lignes</code> et de colonnes (features) dans <code>n_colonnes</code>.",
        starter: `from sklearn.datasets import load_diabetes
X, y = load_diabetes(return_X_y=True)
n_lignes = \nn_colonnes = \nprint(n_lignes, n_colonnes)`,
        solution: `from sklearn.datasets import load_diabetes
X, y = load_diabetes(return_X_y=True)
n_lignes = X.shape[0]
n_colonnes = X.shape[1]
print(n_lignes, n_colonnes)`,
        test: `assert n_lignes == 442, f"lignes={n_lignes}"\nassert n_colonnes == 10, f"colonnes={n_colonnes}"` },
    ]},
  ],
},

];
