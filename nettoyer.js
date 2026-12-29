'use strict'
// Module « Nettoyer les données » dans la forme du parcours : une ligne géante, le pain, et les données qui obéissent à chaque mot.
// Les questions sont dans nettoyer-questions.js. Les données, les piles et leurs gestes viennent de app/scene.js. app/ n'est pas modifié.
const BLANC = '#fff', PALE = '#a9b7ff', BLEU = '#16289b'
const cadre = $('main'), mur = $('.mur'), fente = $('.fente'), ligneEl = $('.ligne'), prise = $('#pain'), dit = $('.dit'), titre = $('h1'), champ = $('#champ'), place = $('.place'), ecrireB = $('#ecrire')
const net = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))   // tout ce que la personne tape passe par ici avant l'écran

// phase : lire, attend, joue (les mots défilent seuls), panne, avis, cherche, relire (sa propre ligne), corrige, ecrit, fin, bilan.
let Q = MODULE[0], mots = [], x, M, G, L = 0, P = 0, bornes = [], petit, tourne = false, avant = 0, phase = 'lire', tire = null, montree = -1, reponse = '', total = '', ancienne = '', fausse = '', aide = false, consigne = '', indiceVu = false, corrigee = false, mienne = false, bonne = false, faute = -1, erreur = null, course = null, numero = 0, brut = null, avantChamp = null
const s = ressort(240, 21), r = ressort(240, 21), va = ressort(240, 21, 1), pose = { x: ressort(240, 21), y: ressort(240, 21), w: ressort(240, 21) }   // comp-carte-designbookmark
const surNombre = () => phase === 'avis' || phase === 'fin', tirable = () => ['lire', 'cherche', 'relire', 'panne'].includes(phase), titreQ = () => Q.titre.replace(' ?', '\u00a0?')

// Une ligne se coupe devant chaque « . » et chaque « [ », hors des guillemets et des parenthèses. Si elle ne se coupe pas bien, elle part telle quelle.
function decouper(t) {
  const bouts = []; let d = 0, prof = 0, g = '', brute = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]; if (g) { if (c === '\\') i++; else if (c === g) g = ''; continue }
    if (c === '"' || c === "'") g = c
    else if ('([{'.includes(c)) { if (c === '[' && !prof && i > d && /[\w\])"']\s*$/.test(t.slice(d, i))) { bouts.push(t.slice(d, i)); d = i } prof++ }
    else if (')]}'.includes(c)) { if (--prof < 0) brute = true }
    else if (!prof && c === '.' && i > d && /[a-z_]/i.test(t[i + 1] ?? '')) { bouts.push(t.slice(d, i)); d = i }
    else if (!prof && (c === ';' || (c === '=' && !'=<>!'.includes(t[i - 1] ?? ' ') && t[i + 1] !== '='))) brute = true
  }
  bouts.push(t.slice(d)); if (brute || g || prof) return { mots: [t], bouts, brute: true }
  const m = []; for (const b of bouts) if (m.length && (/^pd\s*$/.test(m.at(-1)) || /^\.(str|dt|loc|iloc|at|iat|index|values)\s*$/.test(m.at(-1)))) m[m.length - 1] += b; else m.push(b)
  return { mots: m, bouts: m, brute: false }
}
const droits = (t) => t.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ')
function propre(t) {
  t = droits(t); let g = ''
  for (let i = 0; i < t.length; i++) { if (g) { if (t[i] === g) g = '' } else if (t[i] === '"' || t[i] === "'") g = t[i]; else if (t[i] === '#') return t.slice(0, i).trim() }
  return t.trim()
}
// Ce que veut dire un mot de la ligne ; rien si la page ne le connaît pas.
const sens = (n) => Object.hasOwn(Q.dire ?? {}, n) ? Q.dire[n] : Object.hasOwn(DIRE, n) ? DIRE[n] : ''
function sensDe(m) {
  m = m.trim(); if (m === Q.nom) return DIRE[m]
  const c = m.match(/^\[\s*["']([^"']+)["']\s*\]$/); if (c) return brut.cols.some((k) => k.nom === c[1]) ? sens(c[1]) : ''
  const f = m.match(/^(?:pd)?\.(?:(?:str|dt)\.)?(\w+)/); return f ? sens(f[1]) : ''
}
const TYPES = { nombre: 'des nombres', date: 'des dates', texte: 'du texte' }
// Un mot tapé que la page ne connaît pas : on dit ce qu'il a changé. Repris de l'ancien module.
function raconter(v, a) {
  if (!course.r) return 'Python n\'a pas encore lu ce mot.'
  if (v.reponse) return `Python répond ${net(v.reponse.t)}.`
  if (v.mode === 'piles') return v.stade === 'somme' ? 'Chaque pile devient un seul nombre.' : 'Une pile par nom.'
  if (v === a || a.mode !== 'table') return v === a ? 'Le tableau reste le même.' : 'Le tableau a changé.'
  const n = a.lignes.length - v.lignes.length; if (n > 0) return `${n} ligne${n > 1 ? 's' : ''} en moins dans le tableau.`
  const mue = a.cols.length === v.cols.length && v.cols.find((c, i) => c.nom === a.cols[i].nom && c.genre !== a.cols[i].genre); if (mue) return `La colonne contient maintenant ${TYPES[mue.genre]}.`
  return v.focus !== undefined && a.focus === undefined ? 'On garde une seule colonne.' : 'Le tableau a changé.'
}
const expliquer = (k) => k === faute ? net(erreur.dit) : faute >= 0 && k > faute ? 'Python n\'est pas allé jusqu\'ici.' : sensDe(mots[k]) || raconter(vue(k + 1), vue(k))

// La ligne, un bouton par mot. Python reçoit la même, un mot par ligne : il rend l'état des données après chacun.
function ecrire(liste, neufs = []) {
  mots = liste; faute = -1; prise.setAttribute('aria-valuemax', liste.length)
  ligneEl.innerHTML = liste.map((m, i) => `<button class="mot${neufs.includes(i) ? ' neuf' : ''}">${neufs.includes(i) ? net(m).replace(/^(\.(?:str\.)?)([a-z_]+)/, '$1<em>$2</em>') : net(m)}</button>`).join(''); mesurer(); calculer()
}
function calculer() {
  const n = ++numero, c = course = { r: null, vues: new Map() }, t = mots.join('')
  Python.csv = Q.csv; Python.juge = Q.juge; Python.fichier = Q.fichier; Python.avant = `${Q.nom} = pd.read_csv("${Q.fichier}")\n`; Python.colonnes = brut.cols.map((k) => k.nom)
  c.p = Python.demander(decouper(t).brute ? t : `(${mots.join('\n')})`).then((q) => {
    if (n === numero) { c.r = q; if (q.etapes) { try { c.vues = vuesDe(q.etapes) } catch { c.vues = new Map() } voirMot(true) } }
    return q
  })
}
// Le mot k est à la ligne k + 1 : la première ouvre le fichier.
const vue = (k) => k < 1 ? brut : course.vues.get(k + 1) ?? (course.vues.size ? vue(k - 1) : brut)
// Le ressort dépasse un peu son but : sans la main dessus, on ne lit pas le mot d'après.
const lu = () => tire ? s.valeur : Math.min(s.valeur, s.cible)
const motLu = () => borne(Math.round(s.valeur), 0, mots.length)
function voirMot(force) {
  if (surNombre() || phase === 'corrige' || phase === 'bilan') return; const k = motLu(); if (k === montree && !force) return
  const v = vue(k); montree = k; if (v !== Scene.vue || force) montrer(v, k > 0 ? vue(k - 1) : null)
}

// À droite du tableau, on ne dessine que ce que Python comprend : des pains, des francs, des jours. Un texte ne se dessine pas.
const MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ')
const enJour = (t) => { const m = t.match(/^(\d+)(?:er)? (\S+) (\d+)$/); return m ? Date.UTC(+m[3], MOIS.indexOf(m[2]), +m[1]) / 864e5 : NaN }
function dessinDe(v) {
  if (Q.geste === 'ligne') return null
  const k = v.focus ?? v.cols.findIndex((c, i) => i && c.genre !== 'texte'), g = v.cols[k]?.genre; if (k < 1 || g === 'texte') return null
  const vals = v.lignes.map((l) => l.c[k] === null ? NaN : g === 'date' ? enJour(l.c[k]) : Number(l.c[k].replace(',', '.'))), ok = vals.filter((n) => !isNaN(n)); if (!ok.length) return null
  const haut = Math.max(...ok), bas = Math.min(...ok); if (g === 'nombre' && bas < 0) return null
  return { vals, haut, bas, sorte: g === 'date' ? 'jours' : haut <= 150 && ok.every(Number.isInteger) && v.cols[k].nom === 'pains' ? 'grains' : 'barre' }
}
function colonnesDe(v) {
  const n = v?.mode === 'table' ? v.cols : brut.cols
  if (petit) return n.map((c, i) => c.genre === 'nombre' && i ? '64px' : i ? 'minmax(0,1.35fr)' : 'minmax(0,1fr)').join(' ') + (n.length === 2 ? ' minmax(0,1fr)' : '')
  return n.map((c, i) => !i ? 'clamp(110px,11vw,220px)' : c.genre === 'nombre' ? 'clamp(70px,6vw,110px)' : 'clamp(130px,13vw,250px)').join(' ') + ' minmax(0,1fr)'
}
const largeCols = () => borne(innerWidth * .11, 110, 220) + borne(innerWidth * .13, 130, 250) + borne(innerWidth * .06, 70, 110) + 64
function montrer(v, avantV, direct) {
  Scene.montrer(v, avantV, direct); const table = v.mode === 'table'
  mur.style.setProperty('--cols', colonnesDe(v)); mur.classList.toggle('decide', !table && v.gagne !== undefined); mur.classList.toggle('nomme', table && !!v.lignes.length && isNaN(v.lignes[0].id)); if (!table) return
  const d = dessinDe(v), compte = Q.geste === 'ligne' && v.gagne !== undefined
  v.lignes.forEach((l, i) => {
    const b = Scene.bandes.get(l.cle), g = b.el.querySelector('.rang'); [...g.children].forEach((c) => { if (c.textContent === 'NaN') { c.textContent = 'vide'; c.classList.add('vide-ici') } })
    if (d && !isNaN(d.vals[i])) {
      const e = document.createElement('div'), n = d.vals[i]; e.className = d.sorte; e.setAttribute('aria-hidden', 'true')
      e.innerHTML = d.sorte === 'grains' ? `<i style="--n:${Math.ceil(n / 2)}"></i><i style="--n:${Math.floor(n / 2)}"></i>` : `<i style="--p:${d.sorte === 'barre' ? n / (d.haut || 1) : (n - d.bas) / (d.haut - d.bas || 1)}"></i>`; g.append(e)
    } else if (compte) { const e = document.createElement('b'); e.className = 'rangee'; e.textContent = i + 1; g.append(e) }
    if (Q.geste === 'lettre') lettres(b, l, g); if (Q.geste === 'jour') jours(l, g)
  })
  accorder()
}
// « 12500 F » : le nombre et le F se prennent chacun de leur côté. Seul le F gêne Python.
function lettres(b, l, g) {
  const m = l.c[1]?.match(/^(\d+) (F)$/); if (!m) return; const c = document.createElement('span'); c.className = 'deux'
  m.slice(1).forEach((t, i) => { const el = document.createElement('button'), j = document.createElement('span'); el.className = 'case'; j.className = 'jeton'; j.textContent = t; el.append(j); el.setAttribute('aria-pressed', 'false'); el.setAttribute('aria-label', `${t}, ${l.c[0]}`); c.append(el); Scene.case(b, el, j, i ? 'F' : 'nombre') }); g.children[1].replaceChildren(c)
}
function jours(l, g) {
  const m = l.c[1]?.match(/^(\d\d)\/(\d\d)\/(\d{4})$/); if (!m) return; const c = document.createElement('span'); c.className = 'date'
  m.slice(1).forEach((t, i) => { const el = document.createElement('button'); el.className = 'bout'; el.textContent = t; el.setAttribute('aria-label', `${t}, dans ${l.c[1]}, ${l.c[0]}`); el.addEventListener('click', () => toucherJour(i, t)); if (i) c.append('/'); c.append(el) }); g.children[1].replaceChildren(c)
}
function toucherJour(i, t) {
  if (phase !== 'cherche') return; if (!i) return corriger()
  parler(avecIndice(i === 1 ? `${t}, c'est le mois&nbsp;: ${MOIS[+t - 1]}. <span>Cherche le jour.</span>` : `${t}, c'est l'année. <span>Cherche le jour.</span>`))
}
// Rien ne se prend hors de la recherche ; à la touche Tab, on n'entre que dans la première rangée.
function accorder() { let n = 0; $$('.mur :is(.deux .case, .bout)').forEach((e) => { e.disabled = !Scene.libre; e.tabIndex = n++ < e.parentElement.children.length ? 0 : -1 }) }
const libre = (oui) => { Scene.paire = oui ? Q.paire ?? null : null; Scene.liberer(oui); accorder(); Scene.etiqueter() }

function largeurDe(t) { const f = document.createElement('div'); f.className = 'ligne code'; f.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-size:100px'; f.textContent = t; cadre.append(f); const w = f.getBoundingClientRect().width; f.remove(); return w }
const dispo = () => innerWidth - (petit ? 32 : 80), corps = (large, bas) => Math.max(bas, Math.min(100 * dispo() / large, cadre.clientHeight * .16)) + 'px'
function mesurer() {
  petit = innerWidth < 900; const o = cadre.getBoundingClientRect(); x = toile($('main > canvas'), cadre.clientWidth, cadre.clientHeight); if (phase === 'bilan') return
  // Le titre garde la hauteur de la question : le tableau ne saute pas quand il change.
  const dejaLa = titre.textContent; titre.style.minHeight = ''; titre.textContent = titreQ(); titre.style.minHeight = titre.offsetHeight + 'px'; if (dejaLa) titre.textContent = dejaLa
  // Quand un mot part, la ligne garde la taille de sa forme la plus longue : rien ne saute.
  ligneEl.style.fontSize = '100px'; const large = Math.max(ligneEl.getBoundingClientRect().width, Q.retire === undefined ? 0 : largeurDe(Q.ligne.join(''))); ligneEl.style.fontSize = corps(large, petit ? 31 : 24); if (phase === 'ecrit') ajuster()
  const m = mur.getBoundingClientRect(), q = $('.rail').getBoundingClientRect(), l = ligneEl.getBoundingClientRect(), pw = petit ? 26 : 38
  M = { g: m.left, y: m.top - o.top, l: m.width, h: m.height, rail: q.top - o.top + q.height / 2, bp: petit ? 46 : 66 }; L = l.width; P = Math.min(L, dispo())
  bornes = [pw * .87, ...$$('.mot').map((k) => k.getBoundingClientRect().right - l.left)]; const haut = Math.min((M.h - 30) / (2 * brut.lignes.length) - 2.5, (M.l - largeCols()) / 62 * .7)
  mur.style.setProperty('--haut', haut + 'px'); mur.style.setProperty('--pas', haut / .7 + 'px'); mur.style.setProperty('--cols', colonnesDe(Scene.vue)); tailler()
}
function tailler() {
  const base = petit ? Math.min(M.h * .5, M.l / 3.45) : Math.min(M.h * .86, M.l * .24), f = petit ? 20 : borne(M.l * .0265, 26, 46), [un, deux] = legende(); x.font = '800 100px "Roboto Flex"'; x.letterSpacing = '-.03em'; const w = x.measureText(reponse || '88,88').width / 100; x.letterSpacing = '0px'
  x.font = `600 ${f}px "Roboto Flex"`; const lw = Math.max(x.measureText(un).width, x.measureText(deux).width); G = { f, gros: Math.min(base, (petit ? M.l : M.l - f - lw) / (.74 + w)), yc: M.h * (petit ? .4 : .5) }
}
const legende = () => mienne && !bonne ? ['la réponse', 'de ta ligne'] : [Q.unite(total), phase === 'fin' && ancienne ? `${ancienne} avant la correction` : Q.sens]
// Le mot lu est toujours au-dessus du pain : la ligne glisse de ce qui dépasse, en proportion.
const uDe = (v) => { v = borne(v, 0, mots.length); const k = Math.min(mots.length - 1, Math.floor(v)); return entre(bornes[k], bornes[k + 1], v - k) }
const part = () => (L - P) / (L - bornes[0]), glisse = (v) => (uDe(v) - bornes[0]) * part(), xDe = (v) => Math.min(M.g + uDe(v) - glisse(v), innerWidth - M.bp * .55)
const sDe = (a) => sU((a - M.g - bornes[0] * part()) / (1 - part()))
const sU = (u) => { if (u <= bornes[0]) return 0; for (let k = 0; k < mots.length; k++) if (u < bornes[k + 1]) return k + (u - bornes[k]) / (bornes[k + 1] - bornes[k]); return mots.length }
const ecrivable = () => tirable() || surNombre()
function dessiner() {
  x.clearRect(0, 0, cadre.clientWidth, cadre.clientHeight); ecrireB.hidden = !ecrivable(); if (phase === 'bilan') return
  const t = borne(r.valeur, 0, 1.2), e = borne(va.valeur); x.textBaseline = 'middle'
  mur.style.opacity = Math.min(e, 1 - borne(t * 2)); mur.style.visibility = t > .5 ? 'hidden' : ''; ligneEl.style.opacity = dit.style.opacity = e < 1 ? borne(e * 2 - 1) : ''
  if (!surNombre() && phase !== 'ecrit' && L > P + 1) { const g = glisse(s.valeur); if (Math.abs(fente.scrollLeft - g) > 1) fente.scrollLeft = g }
  if (t > .01 && reponse) {
    const g0 = M.g + G.gros * .74, y0 = M.y + G.yc, [un, deux] = legende(); x.textAlign = 'left'; x.fillStyle = BLANC; x.globalAlpha = borne(t * 2 - .6); x.font = `800 ${(G.gros * (.85 + .15 * t)).toFixed(1)}px "Roboto Flex"`; x.letterSpacing = '-.03em'; x.fillText(reponse, g0, y0); const large = x.measureText(reponse).width; x.letterSpacing = '0px'
    const xa = petit ? M.g : g0 + large + G.f, ya = petit ? y0 + Math.max(G.gros * .72, 46) : y0 - G.f * .62; x.globalAlpha = borne(t * 3 - 2); x.font = `600 ${G.f}px "Roboto Flex"`; x.fillText(un, xa, ya); x.fillStyle = PALE; x.fillText(deux, xa, ya + G.f * 1.28); x.globalAlpha = 1
  }
  pain(x, pose.x.valeur, pose.y.valeur, pose.w.valeur, BLEU)
  prise.style.transform = `translate(${pose.x.valeur - prise.offsetWidth / 2}px, ${pose.y.valeur - prise.offsetHeight / 2}px)`; prise.setAttribute('aria-valuenow', motLu()); [...ligneEl.children].forEach((k, i) => k.classList.toggle('lu-ici', lu() > i + .02))
}
function viser(tout) {
  if (surNombre()) { pose.x.cible = M.g + G.gros * .31; pose.y.cible = M.y + G.yc - G.gros * .03; pose.w.cible = G.gros * .62 }
  else { pose.x.cible = phase === 'ecrit' ? M.g + M.l - M.bp * .5 : xDe(s.valeur); pose.y.cible = M.rail; pose.w.cible = M.bp }   // pendant qu'on écrit, le pain attend au bout du chemin
  if (tout) Object.values(pose).forEach((q) => q.poser(q.cible))
}
const simples = [s, r, va], tous = [...simples, ...Object.values(pose)]
function image(t) {
  const dt = avant ? (t - avant) / 1000 : 1 / 60; avant = t; simples.forEach((q) => calme.matches ? q.poser(q.cible) : q.pas(dt))
  viser(calme.matches || (tire && Math.abs(pose.x.valeur - pose.x.cible) < 90)); if (!calme.matches) Object.values(pose).forEach((q) => q.pas(dt)); lire(); dessiner()
  if (tous.some((q) => !q.repos)) requestAnimationFrame(image); else { tourne = false; avant = 0 }
}
const lancer = () => { if (!tourne) { tourne = true; requestAnimationFrame(image) } }
const parler = (h) => { if (dit.dataset.h !== h) { const f = dit.contains(document.activeElement); dit.dataset.h = h; dit.innerHTML = h; if (f) (dit.querySelector('button') ?? titre).focus({ preventScroll: true }) } }
let dite = 0; const rangLu = () => borne(Math.ceil(lu() - .02), 0, mots.length)   // le mot dont on parle
const consigner = (h) => { consigne = h; dite = rangLu(); parler(h) }
// Où que le pain s'arrête, les boutons de la consigne restent : l'indice, corriger, ou s'y fier.
const avecSuite = (k) => [expliquer(k), ...(['cherche', 'relire'].includes(phase) ? consigne.match(/<button.*?<\/button>/g) ?? [] : []).filter((b) => k === faute || !b.includes('id="anglais"'))].join(' ')
const BOUTONS = ['oui', 'verifier', 'suite', 'lire', 'annuler'], boutons = (...k) => BOUTONS.forEach((i) => { $('#' + i).hidden = !k.includes(i) }), viserTitre = () => titre.focus({ preventScroll: true })
function lire() {
  if (!['lire', 'cherche', 'relire', 'joue'].includes(phase)) return; const v = lu(), k = rangLu(); voirMot()
  if (tire || phase === 'joue' || Math.abs(s.valeur - s.cible) > .02 || (calme.matches && k !== dite)) { if (k > 0) parler(avecSuite(k - 1)) }
  dite = k
  if (phase === 'lire' && s.cible >= mots.length - .03 && v >= mots.length - .06) demander()
}
const pause = (ms) => new Promise((k) => setTimeout(k, calme.matches ? Math.min(ms, 60) : ms))
// seule : la ligne vient d'être écrite, elle se lit d'un bout à l'autre sans qu'on tire le pain.
async function demander(seule) {
  phase = 'attend'; tire = null; prise.classList.add('pris'); if (course.r?.panne) calculer(); const c = course, tard = seule || !c.r
  if (seule) { s.poser(0); montree = -1; voirMot(true) } else s.cible = mots.length; lancer()
  if (tard && !c.r) parler(`${seule ? 'Python va lire ta ligne.' : expliquer(mots.length - 1)} <span>${Python.etat === 'pret' ? '' : 'Elle partira toute seule, dès que Python sera là.'}</span>`)
  const q = await c.p; if (c !== course) return; if (q.panne) return tomber(q)
  const bout = q.ok ? mots.length : q.genre === 'SyntaxError' || !q.etapes?.length ? 0 : q.ligne ? borne((q.etapes.filter((e) => e.etat.type !== 'autre').at(-1)?.ligne ?? 1) - 1, 0, mots.length - 1) : mots.length   // le mot en cause suit le dernier que Python a su lire
  // Python est arrivé après le geste, ou la ligne est neuve : elle se relit seule, pour qu'on voie chaque mot agir.
  if (tard && !calme.matches && bout) { phase = 'joue'; s.poser(0); for (let k = 1; k <= bout; k++) { s.cible = k; lancer(); await pause(820); if (c !== course || phase !== 'joue') return } }
  if (q.ok) repondre(q); else fauter(q, bout)
}
function tomber(q) { phase = 'panne'; s.cible = mots.length - 1; prise.classList.remove('pris'); parler(net(q.dit)); lancer() }
// L'erreur de Python, en français ; l'anglais au choix. Le mot en cause est entouré.
function fauter(q, bout) {
  phase = 'relire'; erreur = q.genre === 'NameError' ? { ...q, dit: `${q.dit.split('. ')[0]} ici. Le tableau s'appelle ${Q.nom}, et un texte se met entre guillemets.` } : q
  faute = q.anglais && q.genre !== 'SyntaxError' && bout < mots.length && mots.length > 1 ? bout : -1; $$('.mot').forEach((k, i) => k.classList.toggle('faute', i === faute))
  s.cible = bout; if (calme.matches) s.poser(bout); prise.classList.remove('pris'); titre.textContent = titreQ(); direFaute(false); viserTitre(); lancer()
}
const direFaute = (en) => consigner(`${net(en ? erreur.anglais : erreur.dit)} <button id="corriger">Corriger ma ligne</button>${erreur.anglais ? ` <button id="anglais"${en ? ' data-en="1"' : ''}>${en ? 'En français' : 'En anglais'}</button>` : ''}`)
// Une bonne réponse compte, quelle que soit la méthode ; sauf si elle est tapée d'avance, ou trouvée par hasard.
const partDuTableau = () => new RegExp(`\\b${Q.nom}\\b`).test(mots.join('').replace(/"[^"]*"|'[^']*'/g, ''))
const prouvee = (q) => partDuTableau() && (!Q.preuve || q.etapes.some((e) => e.etat.v?.some?.((k) => k.n === Q.preuve) || e.etat.lignes?.some((l) => l.c.includes(String(Q.preuve))) || e.etat.t === String(Q.preuve)))
function repondre(q) {
  const hasard = q.juste && mienne && !prouvee(q); bonne = q.juste && !hasard; reponse = q.t; ancienne = fausse && fausse !== q.t ? fausse : ''; if (!bonne) fausse = q.t
  total = [...course.vues.values()].at(-1)?.totaux?.get(q.t)?.t ?? ''; const f = document.activeElement === prise
  phase = bonne && (mienne || corrigee || !Q.sain) ? 'fin' : 'avis'; prise.classList.add('pris'); tailler(); r.poser(0); r.cible = 1
  if (phase === 'fin') finir()
  else if (hasard) { titre.textContent = titreQ(); consigner(partDuTableau() ? `C'est bien ${net(q.t)}, mais par hasard. <span>Additionne les pains de chaque ville pour en être sûr.</span>` : `Tu as tapé la réponse toi-même. <span>Pars de ${Q.nom}, et fais-la trouver par Python.</span>`); boutons('verifier') }
  else { titre.textContent = 'Peut-on s\'y fier\u00a0?'; $('#oui').removeAttribute('aria-disabled'); consigner(`${expliquer(mots.length - 1)} <span>Aucune erreur signalée.</span>`); boutons('oui', 'verifier') }
  if (f) viserTitre(); lancer()
}
$('#oui').addEventListener('click', (e) => {
  if (bonne) { phase = 'fin'; tailler(); finir(); viserTitre(); return lancer() }
  if (e.currentTarget.getAttribute('aria-disabled')) return; e.currentTarget.setAttribute('aria-disabled', 'true'); consigner(mienne ? 'Python a suivi ta ligne, mais la question demande autre chose. <span>Vérifie d\'abord.</span>' : Q.oui)
})
// Vérifier : les données reviennent, le pain aussi. Repasser sous la ligne montre quel mot les change.
$('#verifier').addEventListener('click', () => {
  boutons(); indiceVu = false; r.cible = 0; prise.classList.remove('pris'); phase = mienne ? 'relire' : 'cherche'; s.poser(mienne ? mots.length : Q.depart ?? Q.mot); montree = -1; voirMot(true); titre.textContent = mienne ? titreQ() : Q.cherche; viserTitre()
  if (mienne) consigner('Repasse le pain sous ta ligne, mot après mot. <button id="corriger">Corriger ma ligne</button> <button id="aide">Un indice</button>')
  else if (Q.sain) consigner(`${Q.consigne} <button id="fier">Non, je m'y fie</button>`)
  else { libre(true); consigner(`${Q.consigne} <button id="aide">Un indice</button>`) }
  lancer()
})
const SUR = {
  aide() { if (!indiceVu) { indiceVu = true; return consigner(`${mienne ? Q.piste + ' <button id="corriger">Corriger ma ligne</button>' : Q.indice} <button id="aide">Montre-moi</button>`) } mienne ? donner() : montrerMoi() },
  fier() { phase = 'fin'; prise.classList.add('pris'); r.poser(0); r.cible = 1; tailler(); finir(); viserTitre(); lancer() },
  anglais(e) { direFaute(!e.dataset.en); $('#anglais').focus({ preventScroll: true }) }, corriger: () => ouvrirChamp(), depart() { champ.value = Q.ligne.join(''); surSaisie(); champ.focus() },
}
dit.addEventListener('click', (e) => { if (['lire', 'cherche', 'relire', 'ecrit'].includes(phase) && e.target.id) SUR[e.target.id]?.(e.target) })
// Une bonne ligne, donnée après l'indice : elle reste à lire, et la question est notée « avec l'aide ».
function donner() { aide = corrigee = true; mienne = false; ecrire(Q.juste, Q.ajoute); s.poser(0); phase = 'lire'; montree = -1; voirMot(true); viserTitre(); consigner('Voici une ligne qui répond. <span>Tire le pain pour la lire.</span>'); lancer() }
async function montrerMoi() {
  const c = course; aide = true; phase = 'corrige'; libre(false); prise.classList.add('pris'); viserTitre(); s.cible = Q.mot; montree = Q.mot; montrer(vue(Q.mot), vue(Q.mot - 1)); if (Q.marque) Scene.signaler(Q.marque)
  if (Q.geste === 'lettre') $$('.deux .case:last-child').forEach((e) => e.classList.add('marque')); if (Q.geste === 'jour') $$('.bout:first-child').forEach((e) => e.classList.add('marque')); if (Q.geste === 'ligne') ['4', '8'].forEach((k) => Scene.bandes.get(k).el.classList.add('vise'))
  parler(Q.montre); lancer(); await pause(2200); if (c !== course) return
  if (Q.paire) { Scene.paire = Q.paire; const [a, b] = Q.paire.map((n) => Scene.pile(n)); Scene.poser(a, b) } else corriger()
}
// Corriger les données change la ligne, sous les yeux ; puis Python relit.
async function corriger() {
  const f = document.activeElement, clavier = mur.contains(f) && f.matches(':focus-visible'), d = course
  phase = 'corrige'; libre(false); prise.classList.add('pris'); tire = null; corrigee = true
  if (Q.retire !== undefined && !calme.matches) { await ligneEl.children[Q.retire].animate([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 320, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished; if (d !== course) return }
  ecrire(Q.juste, Q.ajoute); s.poser(Q.la)
  if (Q.ajoute && !calme.matches) { Q.ajoute.forEach((i) => ligneEl.children[i].animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 420, easing: 'cubic-bezier(.77,0,.175,1)' })); if (L > P + 1) { const e = $('.neuf em').getBoundingClientRect(); s.poser(sU(e.left + e.width / 2 - ligneEl.getBoundingClientRect().left)) } }
  lancer(); const c = course, res = await c.p; if (c !== course) return; if (!res.ok) return tomber(res); $$('.vise').forEach((e) => e.classList.remove('vise'))
  titre.textContent = titreQ(); consigner(Q.repare)
  // Sur un petit écran, la ligne s'arrête d'abord sur le mot nouveau, puis glisse jusqu'à la suite.
  if (s.valeur !== Q.la) { montrer(vue(Q.la), vue(Q.la - 1)); await pause(1900); if (c !== course) return; s.cible = Q.la; lancer(); await pause(900); if (c !== course) return }
  phase = 'lire'; prise.classList.remove('pris'); s.poser(Q.la); montree = -1; voirMot(true); if (clavier) prise.focus({ preventScroll: true }); lancer()
}

// Écrire : la ligne géante devient un champ, à la même place. On peut tout changer, à toutes les questions.
function ouvrirChamp() {
  if (!ecrivable()) return
  arriver(); avantChamp = { phase, titre: titre.textContent, consigne, libre: Scene.libre, b: BOUTONS.filter((i) => !$('#' + i).hidden) }
  phase = 'ecrit'; tire = null; r.cible = 0; libre(false); prise.classList.add('pris'); boutons('lire', 'annuler'); titre.textContent = titreQ(); place.classList.add('ouvert'); cadre.classList.add('ecrit')
  champ.hidden = false; champ.value = mots.join(''); ajuster(); champ.focus(); champ.setSelectionRange(champ.value.length, champ.value.length); champ.scrollLeft = 1e5; montree = -1; voirMot(true); aider(); dessiner(); lancer()
}
function fermerChamp() { champ.hidden = true; place.classList.remove('ouvert'); cadre.classList.remove('ecrit') }
function annuler() {
  const a = avantChamp; fermerChamp(); phase = a.phase; boutons(...a.b); titre.textContent = a.titre; r.cible = surNombre() ? 1 : 0; libre(a.libre); prise.classList.toggle('pris', !tirable()); consigner(a.consigne); dessiner(); ecrireB.focus({ preventScroll: true }); lancer()
}
function deposer() {
  const t = propre(champ.value); if (!t) { parler(`Ta ligne est vide. <span>Commence par ${Q.nom}, le tableau.</span> <button id="depart">Ligne de départ</button>`); return champ.focus() }
  fermerChamp(); boutons(); mienne = t !== Q.ligne.join(''); if (!mienne) corrigee = false; bonne = false; prise.tabIndex = 0; ecrire(decouper(t).mots)
  const n = note(); if (mienne) n.brouillon = t; else delete n.brouillon; garder(); history.replaceState({ q: Q.id }, ''); viserTitre(); demander(true)
}
function ajuster() { champ.style.fontSize = corps(largeurDe(champ.value || Q.nom) * 1.02, petit ? 22 : 24) }
function surSaisie() { const p = champ.selectionStart, t = droits(champ.value); if (t !== champ.value) { champ.value = t; champ.setSelectionRange(p, p) } ajuster(); aider() }
// Le mot sous le curseur est expliqué, comme celui au-dessus du pain.
function aider() {
  let p = champ.selectionStart, m = ''; for (const b of decouper(champ.value).bouts) { m = b; if (p <= b.length) break; p -= b.length }
  parler(`${sensDe(m) || 'Écris ta ligne.'} <span>Puis Entrée, pour la donner à Python.</span>${champ.value === Q.ligne.join('') ? '' : ' <button id="depart">Ligne de départ</button>'}`)
}
champ.addEventListener('input', surSaisie); document.addEventListener('selectionchange', () => { if (phase === 'ecrit' && document.activeElement === champ && champ.value) aider() })
champ.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); deposer() } else if (e.key === 'Escape') annuler() })
ecrireB.addEventListener('click', ouvrirChamp); $('#lire').addEventListener('click', deposer); $('#annuler').addEventListener('click', annuler)

// Une clé à part : la progression de l'ancien module n'est ni lue, ni changée.
const CLE = 'gci-nettoyer'; let memoire = { ou: MODULE[0].id, q: {} }
try { const m = JSON.parse(localStorage.getItem(CLE)); if (m?.q && typeof m.q === 'object') memoire = { ou: m.ou, bilan: m.bilan, q: m.q }; else if (m?.ou) memoire = { ou: m.ou, q: m.fin ? { [m.ou]: { fin: m.fin } } : {} } } catch {}   // la seconde forme date du matin du 29 décembre
const note = (q = Q) => memoire.q[q.id] ??= {}, garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)) } catch {} }
const suivante = () => { const i = MODULE.indexOf(Q); return [...MODULE.slice(i + 1), ...MODULE.slice(0, i)].find((q) => !note(q).fin) }
function finir() {
  titre.textContent = titreQ(); prise.tabIndex = -1
  consigner(`${Q.fin} <span>Question ${MODULE.indexOf(Q) + 1} sur ${MODULE.length}${aide ? ', avec l\'aide.' : mienne ? '&nbsp;: ta ligne a répondu.' : Q.sain ? '&nbsp;: Python avait raison.' : '&nbsp;: tu as trouvé l\'erreur.'}</span>`)
  const fin = { reponse, total, ancienne, aide, mienne, ligne: mots }; memoire.q[Q.id] = { fin }; garder(); history.replaceState({ q: Q.id, fin }, ''); $('#suite').textContent = suivante() ? 'Question suivante' : 'Voir mon tableau'; boutons('suite')
}
function ouvrir(q, fin) {
  if (phase === 'ecrit') fermerChamp(); cadre.classList.remove('bilan'); const meme = Scene.vue && Q.csv === q.csv
  Q = q; numero++; tire = null; montree = -1; phase = fin ? 'fin' : 'lire'; corrigee = bonne = !!fin; aide = !!fin?.aide; reponse = fin?.reponse ?? ''; total = fin?.total ?? ''; ancienne = fausse = fin?.ancienne ?? ''; boutons(); prise.tabIndex = 0; prise.classList.toggle('pris', !!fin); document.title = `${Q.court}, GCI Academy X SCITI`; memoire.ou = Q.id; memoire.bilan = false
  const [tete, ...rangs] = Q.csv.trim().split('\n').map((l) => l.split(',')); brut = { mode: 'table', cols: tete.map((nom, i) => ({ nom, genre: rangs.every((l) => l[i] === '' || !isNaN(l[i])) ? 'nombre' : 'texte' })), lignes: rangs.map((l, i) => ({ id: String(i), cle: String(i), c: l.map((t) => t || null) })) }
  const b = !fin && note().brouillon; mienne = fin ? !!fin.mienne : !!b
  petit = innerWidth < 900; course = null; Scene.vider(Q, meme); mur.classList.remove('haute', 'par-ligne'); titre.textContent = titreQ(); montrer(brut, null, true); libre(false); s.poser(0); ecrire(fin ? fin.ligne ?? Q.juste : b ? decouper(b).mots : Q.ligne, fin && !mienne ? Q.ajoute : [])
  if (fin) { s.poser(mots.length); r.poser(1); finir() } else { r.cible = 0; consigner(b ? 'Ta ligne est restée ici. <span>Tire le pain pour la relire.</span> <button id="corriger">Corriger ma ligne</button>' : Q.debut); garder() }
  lancer()
}
$('#suite').addEventListener('click', () => { const q = suivante(); if (!q) { history.pushState({ bilan: true }, ''); return bilan() } history.pushState({ q: q.id }, ''); ouvrir(q); viserTitre() })
addEventListener('popstate', ({ state: e }) => { if (e?.bilan) return bilan(); const q = MODULE.find((m) => m.id === e?.q); if (q) ouvrir(q, e.fin) })

// La fin : le tableau de la personne, dans la forme de celui de « Repartir ». Chaque question se rouvre ; faite avec l'aide, elle se refait.
function bilan() {
  if (phase === 'ecrit') fermerChamp(); phase = 'bilan'; numero++; course = null; tire = null; boutons(); cadre.classList.add('bilan'); memoire.bilan = true; garder(); titre.style.minHeight = ''; document.title = 'Ton tableau, GCI Academy X SCITI'
  const n = MODULE.filter((q) => note(q).fin).length, aidees = MODULE.filter((q) => note(q).fin?.aide).length; titre.textContent = n === 6 ? 'Ton tableau\u00a0: six questions, six réponses.' : `Ton tableau\u00a0: ${n} question${n > 1 ? 's' : ''} sur six.`
  $('tbody').innerHTML = MODULE.map((q) => { const f = note(q).fin; return `<tr><th scope="row"><button data-q="${q.id}">${net(q.titre).replace(' ?', '&nbsp;?')}</button>${f?.aide ? '<small>Avec l\'aide</small>' : ''}</th><td class="code">${f ? net((f.ligne ?? q.juste).join('')).replace(/(?=[.[])/g, '<wbr>') : '…'}</td><td>${f ? net(f.reponse) : '…'}</td></tr>` }).join('')
  parler(aidees ? `Module terminé. <span>Touche ${aidees > 1 ? 'une question faite' : 'la question faite'} avec l'aide pour la refaire sans.</span>` : 'Module terminé. <span>Au départ, cinq lignes sur six donnaient une réponse fausse, et Python n\'avait rien signalé.</span>'); dit.style.opacity = ''; mesurer(); dessiner(); viserTitre(); scrollTo(0, 0)
}
$('tbody').addEventListener('click', (e) => { const q = MODULE.find((m) => m.id === e.target.dataset.q); if (!q) return; const f = note(q).fin, fin = f && !f.aide ? f : undefined; history.pushState({ q: q.id, ...(fin && { fin }) }, ''); ouvrir(q, fin); viser(true); dessiner(); viserTitre() })
// Le notebook : après la première cellule, chaque question ouvre son fichier et se relance seule.
function carnet() {
  const md = (t) => ({ cell_type: 'markdown', metadata: {}, source: t }), py = (t) => ({ cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: t }), fichiers = new Map(MODULE.map((q) => [q.fichier, q.csv]))
  const cellules = [md('# Nettoyer les données\n\nMes réponses, avec GCI Academy X SCITI (projet personnel, non officiel). Les données sont inventées.\n\nLance d\'abord la cellule du dessous : elle écrit les fichiers.'), py('import pandas as pd\n\n' + [...fichiers].map(([f, c]) => `with open("${f}", "w", encoding="utf-8") as f:\n    f.write("""${c}""")`).join('\n\n'))]
  for (const q of MODULE) { const f = note(q).fin; if (f) cellules.push(md(`## ${q.titre}\n\nMa réponse : ${f.reponse}.${f.aide ? ' Avec l\'aide.' : ''}\n\n${q.appris}`), py(`${q.nom} = pd.read_csv("${q.fichier}")\n\n${(f.ligne ?? q.juste).join('')}`)) }
  return { cells: cellules, metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' }, language_info: { name: 'python' } }, nbformat: 4, nbformat_minor: 4 }
}
$('#emporter').addEventListener('click', (e) => {
  const b = e.currentTarget, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(carnet(), null, 1)], { type: 'application/x-ipynb+json' })); a.download = 'nettoyer-les-donnees.ipynb'; a.click()
  b.textContent = 'Notebook téléchargé'; clearTimeout(b.minuteur); b.minuteur = setTimeout(() => { b.textContent = 'Emporter mon travail' }, 3600); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
})

// Les gestes sur les données.
const avecIndice = (h) => phase === 'cherche' && !h.startsWith('Tu tiens') ? `${h} <button id="aide">${indiceVu ? 'Montre-moi' : 'Un indice'}</button>` : h
Scene.surMessage = (fort, suite) => parler(fort ? avecIndice(`${fort} <span>${suite}</span>`) : consigne)
Scene.surPose = () => corriger()
Scene.surRetire = (l, k) => {
  if (k === 'F') { corriger(); return true }
  if (k === 'nombre') { parler(avecIndice(`${l.c[1].slice(0, -2)}, c'est bien la recette de ${l.c[0]}. <span>Cherche ce qui n'est pas un chiffre.</span>`)); return false }
  const vrai = Q.csv.trim().split('\n')[Number(l.cle) + 1].split(',')[k]
  if (vrai !== '') { parler(avecIndice(`${l.c[0]} a bien vendu ${l.c[k]} pains, c'est dans le fichier. <span>Cherche un nombre qui n'y était pas.</span>`)); return false }
  corriger(); return true
}
Scene.surDouble = (a, b) => {
  if (a.c.join('|') !== b.c.join('|')) { parler(avecIndice(`${a.c[0]} et ${b.c[0]} sont deux boutiques différentes. <span>Cherche deux lignes pareilles.</span>`)); return false }
  corriger(); return true
}

ligneEl.addEventListener('click', (e) => {
  const m = e.target.closest('.mot'); if (!m) return; arriver(); const i = [...ligneEl.children].indexOf(m); if (!ecrivable()) return
  if (phase === 'panne') phase = 'lire'; if (tirable()) { s.cible = i + 1; if (Math.abs(s.valeur - s.cible) < .02) parler(avecSuite(i)); return lancer() }
  const h = `${expliquer(i)} <span>Touche encore pour revenir.</span>`; parler(dit.dataset.h === h ? consigne : h)
})
prise.addEventListener('pointerdown', (e) => { if (tire || e.button || !tirable()) return; arriver(); if (phase === 'panne') phase = 'lire'; tire = { id: e.pointerId, d: e.clientX - pose.x.valeur }; prise.setPointerCapture(e.pointerId) })
addEventListener('pointermove', (e) => { if (tire?.id !== e.pointerId || !tirable()) return; s.poser(sDe(e.clientX - tire.d)); lancer() })
const lacher = (e) => { if (tire?.id !== e.pointerId) return; tire = null; if (tirable()) { s.cible = Math.round(s.valeur); lancer() } }; addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher)
prise.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d || !tirable()) return; e.preventDefault(); arriver(); if (phase === 'panne') phase = 'lire'; s.cible = borne(Math.round(s.cible) + d, 0, mots.length); lancer() })
// Au doigt, on peut aussi pousser la ligne elle-même : le pain suit.
let pousse = false; ['touchstart', 'wheel'].forEach((e) => fente.addEventListener(e, () => { pousse = true }, { passive: true })); fente.addEventListener('focusin', () => { pousse = false })
const poussable = () => pousse && !tourne && !tire && ['lire', 'cherche', 'relire'].includes(phase)
fente.addEventListener('scroll', () => { if (!poussable() || L <= P + 1) return; const g = fente.scrollLeft; if (Math.abs(g - glisse(s.valeur)) < 3) return; s.poser(sU(bornes[0] + g / part())); viser(true); lire(); dessiner() })
fente.addEventListener('scrollend', () => { if (poussable() && s.valeur % 1) { s.cible = Math.round(s.valeur); lancer() } })

// L'arrivée depuis « Repartir » : le pain part de là où il était.
let venu = null; try { venu = JSON.parse(sessionStorage.getItem('module')); sessionStorage.removeItem('module') } catch {}
function arriver() { if (va.cible === 1 && !va.repos) { va.poser(1); viser(true) } }
Python.suivis.push(() => { document.body.classList.toggle('pret', Python.etat === 'pret'); if (Python.etat !== 'pret' || !course) return; if (course.r?.panne) calculer(); if (phase === 'panne') { phase = 'lire'; consigner('Python est revenu. <span>Tire le pain jusqu\'au bout.</span>') } })
Python.moteur = 'nettoyer.worker.js?v=1'; annoncer($('#python')); Scene.installer(mur); Python.demarrer()
// Page rechargée ou Retour : on retrouve sa question. « Reprendre », sur la page d'accueil, aussi.
let garde = history.state; if (!garde?.q && !garde?.bilan) garde = !new URLSearchParams(location.search).has('reprise') ? null : memoire.bilan ? { bilan: true } : { q: memoire.ou, fin: memoire.q[memoire.ou]?.fin }
{ const q = MODULE.find((m) => m.id === garde?.q) ?? MODULE[0]; history.replaceState(garde?.bilan ? { bilan: true } : { q: q.id, ...(garde?.fin && { fin: garde.fin }) }, ''); if (garde?.bilan) { ouvrir(q); bilan() } else ouvrir(q, garde?.fin) }
if (phase !== 'bilan') { viser(true); if (venu && !calme.matches) { va.poser(0); va.cible = 1; pose.x.poser(venu.x); pose.y.poser(venu.y); pose.w.poser(venu.w) } }
dessiner(); document.documentElement.classList.remove('arrive'); lancer()
// Les polices arrivent pendant le vol du pain : on remesure, sans le couper.
const refaire = () => { mesurer(); if (va.repos && phase !== 'bilan') viser(true); dessiner() }; addEventListener('resize', refaire); document.fonts.ready.then(refaire)
