'use strict'
// Commun aux trois écrans « Demander » (28 décembre 2026) : mille jours inventés, le vrai Python du module, les mots.
// Rien de app/ n'est modifié. La page ne connaît pas la réponse : elle attend celle de Python.
const JOURS = (() => {
  let g = 20261228; const alea = () => { g = (g * 1664525 + 1013904223) >>> 0; return g / 4294967296 }
  const cloche = () => (alea() + alea() + alea() + alea() - 2) / .58
  const semaine = [122, 96, 88, 91, 104, 131, 113], rythme = [0, -4, -5, -3, 1, 13, 10], debut = Date.UTC(2024, 3, 1)
  return Array.from({ length: 1000 }, (_, i) => {
    const d = new Date(debut + i * 864e5), an = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5
    const saison = Math.cos((an - 285) / 365 * 2 * Math.PI)
    const pains = i < 7 ? semaine[i] : Math.max(34, Math.min(146, Math.round(86 + saison * 17 + rythme[i % 7] + cloche() * 13)))
    return { date: d.toISOString().slice(0, 10), d, pains, chaleur: Math.round(28 - saison * 1.8 + cloche() * 1.3) }
  })
})()
// Un seul plus mauvais jour, un seul meilleur jour : la question a une réponse, et une seule.
JOURS[641].pains = 31; JOURS[928].pains = 149
const CSV = 'date,pains,chaleur\n' + JOURS.map((j) => `${j.date},${j.pains},${j.chaleur}`).join('\n') + '\n'
const enDate = (j) => j.d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const trouver = (n) => JOURS.findIndex((j) => j.pains === n)
const MOTS = {
  jours: 'Le tableau de Jessie, déjà ouvert. Mille jours.', '["pains"]': 'La colonne des pains, sans les dates.', '["date"]': 'La colonne des dates.', '["chaleur"]': 'La colonne de la chaleur.',
  '.min()': 'Le plus petit nombre. Les parenthèses veulent dire : fais-le.', '.max()': 'Le plus grand nombre. Les parenthèses veulent dire : fais-le.',
}
const Python = {
  // « Voir » change ces trois réglages : son moteur charge aussi matplotlib.
  moteur: 'app/python.worker.js?v=7', poids: 49821164, avant: 'jours = pd.read_csv("jours.csv")\n',
  csv: CSV,   // « Se méfier » le remplace : son fichier contient une faute, puis il est corrigé.
  fichier: 'jours.csv', juge: 'True', colonnes: ['date', 'pains', 'chaleur'],   // le module « Nettoyer les données » les remplace.
  etat: 'charge', recu: 0, n: 0, w: null, attentes: new Map(), minuteur: 0, suivis: [],
  get part() { return this.etat === 'pret' ? 1 : Math.min(1, this.recu / this.poids) },
  get dit() { return this.etat === 'pret' ? 'Python est prêt.' : this.etat === 'panne' ? 'Python n\'a pas pu arriver. Vérifie ta connexion.' : this.part >= 1 ? 'Python démarre.' : `Python arrive : ${Math.floor(this.part * 100)}\u00a0%` },
  demarrer() {
    clearTimeout(this.minuteur); this.w?.terminate(); this.recu = 0; this.dire('charge')
    this.w = new Worker(this.moteur)
    this.w.onmessage = ({ data: d }) => {
      if (d.quoi === 'avance') { this.recu = d.recu; this.dire('charge') }
      else if (d.quoi === 'pret') this.dire('pret')
      else if (d.quoi === 'panne') this.tomber()
      else if (d.quoi === 'debut') this.minuteur = setTimeout(() => { this.tout({ sansFin: true }); this.demarrer() }, 8000)
      else if (d.quoi === 'fin') { clearTimeout(this.minuteur); const f = this.attentes.get(d.id); this.attentes.delete(d.id); f?.(d.resultat) }
    }
    this.w.onerror = () => this.tomber()
  },
  dire(e) { this.etat = e; this.suivis.forEach((f) => f(e)) },
  tout(r) { this.attentes.forEach((f) => f(r)); this.attentes.clear() },
  tomber() { this.dire('panne'); this.tout({ panne: true }) },
  // Rend { ok, t, n } ou { ok: false, dit } ; le fichier est ouvert juste avant la ligne de la personne.
  async demander(ligne, cadre) {
    if (this.etat === 'panne') this.demarrer()
    const r = await new Promise((ok) => { const id = ++this.n; this.attentes.set(id, ok); this.w.postMessage({ id, code: this.avant + ligne, csv: this.csv, fichier: this.fichier, juge: this.juge, cadre }) })
    if (r.panne) return { ok: false, panne: true, dit: this.dit }
    if (r.sansFin) return { ok: false, etapes: [], dit: 'Cette ligne ne s\'arrêtait plus. Python redémarre.' }
    if (!r.ok) return { ok: false, dit: enFrancais(r.erreur, { colonnes: this.colonnes, fichier: this.fichier }), anglais: `${r.erreur.type}: ${r.erreur.message}`, genre: r.erreur.type, ligne: r.erreur.ligne, etapes: r.etapes }
    if (r.dessin) return { ok: true, dessin: r.dessin }
    // Une ligne qui rend une colonne ou un tableau est correcte, mais ne donne pas encore une réponse.
    const sans = { serie: 'Ta ligne donne une liste, pas encore une seule réponse.', table: 'Ta ligne donne un tableau, pas encore une seule réponse.', groupes: 'Ta ligne fait des piles, mais ne donne pas encore de réponse.' }; sans.liste = sans.autre = sans.serie
    return { ok: r.fin?.type === 'valeur', dit: r.fin?.type === 'valeur' ? '' : sans[r.fin?.type] ?? 'Ta ligne ne donne pas de réponse.', t: r.fin?.t ?? '', n: Number(String(r.fin?.t).replace(',', '.')), etapes: r.etapes, juste: r.juste }
  },
}
// L'avancée affichée est la vraie : les octets reçus. Même place sur les trois écrans.
function annoncer(p) {
  p.innerHTML = '<span></span><i><b></b></i><button type="button" hidden>Réessayer</button>'
  const [t, j, b] = p.children; b.addEventListener('click', () => Python.demarrer())
  const maj = () => { t.textContent = Python.dit; j.hidden = Python.etat !== 'charge'; j.firstChild.style.transform = `scaleX(${Python.part})`; b.hidden = Python.etat !== 'panne' }
  Python.suivis.push(maj); maj()
}
function pain(x, a, b, w, bord) {
  const h = w * .64; if (bord) { x.fillStyle = bord; x.beginPath(); x.roundRect(a - w / 2 - 4, b - h / 2 - 4, w + 8, h + 8, h / 2 + 4); x.fill() }
  x.fillStyle = '#f5c531'; x.beginPath(); x.roundRect(a - w / 2, b - h / 2, w, h, h / 2); x.fill(); x.strokeStyle = '#a87a0c'; x.lineWidth = Math.max(1.5, h * .085); x.lineCap = 'round'
  for (const k of [-.27, 0, .27]) { x.beginPath(); x.moveTo(a + (k + .06) * w, b - h * .27); x.quadraticCurveTo(a + (k - .03) * w, b, a + (k - .06) * w, b + h * .27); x.stroke() }
}
const entre = (a, b, t) => a + (b - a) * t
// Revenir des jours plus tard : la page d'accueil propose la dernière étape ouverte. Rien d'autre n'est gardé ici.
{ const page = location.pathname.split('/').pop(); if (['demander-1-le-doigt.html', 'voir.html', 'mefier.html', 'repartir.html', 'nettoyer.html'].includes(page)) try { localStorage.setItem('gci-etape', page) } catch {} }
