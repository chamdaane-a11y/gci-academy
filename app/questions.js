'use strict'
// Module « Nettoyer les données ». Toutes les données sont inventées.
// juge : expression Python, r est la réponse du code. On juge la valeur, jamais la méthode.
const PAINS = `boutique,ville,pains
Jessie,Cotonou,122
Bio,Parakou,54
Codjo,Porto-Novo,88
Dado,cotonou,97
Essi,Porto-Novo,113
Femi,Parakou,
Gildas,Cotonou,105
Houefa,Parakou,76
Ines,Porto-Novo,94
Jonas,cotonou,118
Koffi,Porto-Novo,83
Lola,Parakou,61
`
const QUESTIONS = [
  {
    id: 'ville', avisPython: 'Porto-Novo', avisJuste: 'Cotonou', plafond: 442, preuve: 442, court: 'La ville qui vend le plus', titre: 'Quelle ville a vendu le plus de pains ?', fichier: 'pains.csv', csv: PAINS,
    avis: ['Cotonou', 'Parakou', 'Porto-Novo'],
    code: 'df = pd.read_csv("pains.csv")\n(df\n  .groupby("ville")\n  ["pains"]\n  .sum()\n  .idxmax())',
    solution: 'df = pd.read_csv("pains.csv")\n(df\n  .replace("cotonou", "Cotonou")\n  .groupby("ville")\n  ["pains"]\n  .sum()\n  .idxmax())',
    juge: 'str(r).strip().lower() == "cotonou"', paire: ['cotonou', 'Cotonou'],
    cherche: '(df', doute: 'Lis les noms sous les piles. Tu peux en poser une sur une autre.',
    indice: 'Deux piles portent presque le même nom.',
    appris: 'Une majuscule fait deux villes.', explication: 'Une majuscule faisait deux villes de Cotonou, et Python n\'a rien signalé.',
  },
  {
    id: 'moyenne', avisPython: 'Moins de 90', avisJuste: '90 ou plus', court: 'La vente moyenne', titre: 'Combien de pains vend une boutique, en moyenne ?', fichier: 'pains.csv', csv: PAINS,
    avis: ['Moins de 90', '90 ou plus'],
    code: 'df = pd.read_csv("pains.csv")\ndf["pains"] = df["pains"].fillna(0)\ndf["pains"].mean()',
    solution: 'df = pd.read_csv("pains.csv")\ndf["pains"].mean()',
    juge: 'abs(float(r) - 91.909) < 0.1',
    cherche: 'fillna', geste: 'case', colonne: 'pains',
    doute: 'Clique sur les numéros des lignes et regarde le tableau. Un nombre en trop ? Tire-le hors de sa case.',
    indice: 'Après la ligne 2, regarde Femi. Sa boutique a-t-elle vraiment vendu 0 pain ?',
    marque: '5', appris: 'Un vide n\'est pas un 0.', explication: 'Femi n\'avait pas donné son chiffre. Écrire 0 à la place d\'un vide faisait baisser la moyenne. Voici celle des 11 boutiques connues.',
  },
  {
    id: 'boutique', avisPython: 'Jessie', avisJuste: 'Jessie', court: 'La boutique qui vend le plus', titre: 'Quelle boutique a vendu le plus de pains ?', fichier: 'pains.csv', csv: PAINS,
    avis: ['Jessie', 'Essi', 'Jonas'],
    code: 'df = pd.read_csv("pains.csv")\n(df\n  .set_index("boutique")\n  ["pains"]\n  .idxmax())',
    solution: 'df = pd.read_csv("pains.csv")\n(df\n  .set_index("boutique")\n  ["pains"]\n  .idxmax())',
    juge: 'r == "Jessie"',
    cherche: 'idxmax', doute: 'Cherche ce qui pourrait fausser cette réponse.',
    indice: 'Le fichier a bien un vide et une ville mal écrite. Est-ce que cela change la plus grande valeur connue ?',
    appris: 'Un défaut du fichier ne fausse pas tout.', explication: 'Le vide et la ville mal écrite sont toujours là, mais ils ne changent pas cette réponse. Une réserve reste à écrire : Femi n\'a pas donné son chiffre.',
  },
  {
    id: 'recette', avisPython: '9800 F', avisJuste: '12500 F', court: 'La plus grosse recette', titre: 'Quelle est la plus grosse recette ?', fichier: 'recettes.csv',
    csv: 'boutique,recette\nJessie,12500 F\nBio,5400 F\nCodjo,8800 F\nDado,9700 F\nEssi,11300 F\nFemi,9800 F\nGildas,10500 F\nHouefa,7600 F\nInes,9400 F\nJonas,11800 F\nKoffi,8300 F\nLola,6100 F\n',
    avis: ['9800 F', '11800 F', '12500 F'],
    code: 'df = pd.read_csv("recettes.csv")\ndf["recette"].max()',
    solution: 'df = pd.read_csv("recettes.csv")\ndf["recette"] = (df["recette"]\n  .str.replace(" F", "")\n  .astype(int))\ndf["recette"].max()',
    juge: 'str(r).replace("F", "").strip() in ("12500", "12500.0")',
    cherche: 'read_csv', doute: 'Compare cette réponse avec toute la colonne.',
    indice: 'La colonne « recette » contient du texte, à cause du « F ». Un texte se compare lettre par lettre : « 9 » passe après « 1 ».',
    appris: 'Un nombre suivi de « F » est du texte.', explication: 'Pour Python, « 9800 F » était un texte, comparé lettre par lettre. Une fois changée en nombre, la colonne se compare comme il faut.',
  },
  {
    id: 'compte', avisPython: '13', avisJuste: '12', court: 'Le nombre de boutiques', titre: 'Combien de boutiques ont répondu ?', fichier: 'reponses.csv',
    csv: 'boutique,ville,pains\nJessie,Cotonou,122\nBio,Parakou,54\nCodjo,Porto-Novo,88\nDado,Cotonou,97\nEssi,Porto-Novo,113\nFemi,Parakou,70\nGildas,Cotonou,105\nHouefa,Parakou,76\nEssi,Porto-Novo,113\nInes,Porto-Novo,94\nJonas,Cotonou,118\nKoffi,Porto-Novo,83\nLola,Parakou,61\n',
    avis: ['11', '12', '13'],
    code: 'df = pd.read_csv("reponses.csv")\ndf["boutique"].count()',
    solution: 'df = pd.read_csv("reponses.csv")\ndf = df.drop_duplicates()\ndf["boutique"].count()',
    juge: 'int(r) == 12',
    cherche: 'read_csv', geste: 'ligne', doute: 'Lis la première colonne, nom par nom. Tu peux poser une ligne sur une autre.',
    indice: 'Une boutique a répondu deux fois. La méthode drop_duplicates() retire les lignes répétées.',
    appris: 'Une ligne répétée compte deux fois.', explication: 'Essi était écrite deux fois. Compter des lignes, ce n\'est pas compter des boutiques.',
  },
  {
    id: 'date', avisPython: '1er déc.', avisJuste: '28 nov.', court: 'La première ouverture', titre: 'Quand la première boutique a-t-elle ouvert ?', fichier: 'ouvertures.csv',
    csv: 'boutique,ouverture\nJessie,03/12/2026\nBio,05/12/2026\nCodjo,28/11/2026\nDado,01/12/2026\nEssi,30/11/2026\nFemi,09/12/2026\nGildas,02/12/2026\nHouefa,12/12/2026\n',
    avis: ['28 nov.', '30 nov.', '1er déc.'],
    code: 'df = pd.read_csv("ouvertures.csv")\ndf["ouverture"].min()',
    solution: 'df = pd.read_csv("ouvertures.csv")\ndf["ouverture"] = pd.to_datetime(\n  df["ouverture"],\n  dayfirst=True)\ndf["ouverture"].min()',
    juge: 'pd.to_datetime(r, dayfirst=True) == pd.Timestamp("2026-11-28")',
    cherche: 'read_csv', doute: 'Lis les dates de la colonne, une par une.',
    indice: 'Ces dates sont encore du texte : « 01 » passe avant « 28 », sans regarder le mois. Essaie pd.to_datetime(..., dayfirst=True).',
    appris: 'En texte, une date se trie par le jour.', explication: 'Pour Python, ces dates étaient du texte. Avec pd.to_datetime et dayfirst=True, il lit le jour, puis le mois.',
  },
]
