'use strict'
// Les données, à droite. Quatre vues : tableau, piles, totaux, une valeur. Repris de 2-les-piles-v2.html.
function vuesDe(etapes) {
  const parLigne = new Map()
  let base = null, prec = null, alias = new Map()
  const cle = (id) => alias.get(id) ?? id
  for (const { ligne, etat: s } of etapes) {
    let v = null
    if (s.type === 'table') {
      const connus = base && new Set(base.lignes.map((l) => l.id))
      // L'index a changé (set_index) mais pas l'ordre : on garde l'identité des lignes.
      if (base && base.lignes.length === s.lignes.length && !s.lignes.some((l) => connus.has(l.id))) alias = new Map(s.lignes.map((l, i) => [l.id, base.lignes[i].cle]))
      v = base = { mode: 'table', cols: s.cols, lignes: s.lignes.map((l) => ({ ...l, cle: cle(l.id) })) }
    } else if (s.type === 'serie') {
      const val = new Map(s.v.map((x) => [x.id, x]))
      if (prec?.mode === 'piles' && s.v.every((x) => prec.groupes.some((g) => g.nom === x.id))) v = { ...prec, stade: 'somme', totaux: val }
      else {
        const k = base ? base.cols.findIndex((c) => c.nom === s.nom) : -1
        if (k >= 0 && s.v.every((x) => base.lignes.some((l) => l.id === x.id))) v = { mode: 'table', focus: k, cols: base.cols.map((c, i) => (i === k ? { ...c, genre: s.genre } : c)), lignes: base.lignes.filter((l) => val.has(l.id)).map((l) => ({ ...l, c: l.c.map((t, i) => (i === k ? val.get(l.id).t : t)) })) }
        else v = { mode: 'table', focus: 1, cols: [{ nom: '', genre: 'texte' }, { nom: s.nom === 'None' ? '' : s.nom, genre: s.genre }], lignes: s.v.map((x) => ({ id: x.id, cle: 's-' + x.id, c: [x.id, x.t] })) }
      }
    } else if (s.type === 'groupes' && base) {
      v = { mode: 'piles', stade: s.v ? 'hauteur' : 'groupe', groupes: s.g.map((g) => ({ nom: g.nom, cles: g.ids.map(cle) })), vals: new Map(Object.entries(s.v ?? {}).map(([i, x]) => [cle(i), x])), noms: new Map(base.lignes.map((l) => [l.cle, l.c[0]])) }
    } else if (s.type === 'valeur' && prec) v = { ...prec, reponse: s, gagne: s.t }
    if (v) { parLigne.set(ligne, v); prec = v }
  }
  return parLigne
}

const Scene = {
  boite: null, bandes: new Map(), piles: new Map(), vue: null, nbLignes: 12, plafond: 0, paire: null, retards: [],
  tenue: null, visee: null, choisie: null, surPose: () => {}, surMessage: () => {}, surRetire: () => false, surDouble: () => false, geste: null, colonne: null, libre: false, attendre: false,
  installer(boite) {
    this.boite = boite; this.cols = boite.querySelector('.cols')
    this.lancer = () => {}
    new ResizeObserver(() => this.vue && this.placer(true)).observe(boite)
  },
  // Le même fichier d'une question à l'autre : les bandes restent, et glissent à leur place.
  vider(q, garder) {
    this.piles.forEach((p) => p.el.remove()); this.piles = new Map()
    if (garder) this.bandes.forEach((b) => { b.ox.poser(0); b.oy.poser(0); b.el.classList.remove('partie', 'prise', 'vise') }); else { this.bandes.forEach((b) => b.el.remove()); this.bandes = new Map() }
    this.vue = null; this.marque = null; this.tenue = this.choisie = this.visee = null; this.attendre = false
    this.plafond = q.plafond ?? 0; this.paire = q.paire ?? null; this.geste = q.geste ?? null; this.colonne = q.colonne ?? null; this.boite.classList.toggle('haute', !!this.geste); this.boite.classList.toggle('par-ligne', this.geste === 'ligne'); this.nbLignes = q.csv.trim().split('\n').length - 1
  },
  bande(cle) {
    let b = this.bandes.get(cle)
    if (!b) {
      const el = document.createElement('div')
      el.className = 'bande'; el.innerHTML = '<div class="rang"></div><div class="brique"><span></span><b></b></div>'
      this.boite.append(el)
      b = { cle, el, neuve: true, x: ressort(240, 21), y: ressort(240, 21), l: ressort(240, 21), h: ressort(240, 21), ox: ressort(300, 26), oy: ressort(300, 26) }
      this.bandes.set(cle, b)
      this.lancer = moteur([...this.bandes.values()].flatMap((m) => [m.x, m.y, m.l, m.h, m.ox, m.oy]), () => this.dessiner())
    }
    return b
  },
  montrer(vue, avant, direct) {
    this.vue = vue; this.reposer()
    const b = this.boite, piles = vue.mode === 'piles'
    b.classList.toggle('empile', piles); b.classList.toggle('groupe', piles && vue.stade === 'groupe'); b.classList.toggle('somme', piles && vue.stade === 'somme')
    const presentes = new Set()
    if (piles) {
      vue.groupes.forEach((g) => g.cles.forEach((c) => {
        const m = this.bande(c), n = vue.vals.get(c); presentes.add(c)
        const [nom, val] = m.el.querySelector('.brique').children
        nom.textContent = vue.noms.get(c) ?? c; val.textContent = n === undefined ? '' : n === null ? 'NaN' : String(n).replace('.', ',')
        m.el.classList.toggle('vide', n === null || (n === undefined && m.el.classList.contains('vide'))); m.el.classList.toggle('gagne', n !== null && g.nom === vue.gagne)
      }))
    } else {
      const gabarit = vue.cols.map((c, i) => (i === 0 ? 'minmax(80px, 24%)' : c.genre === 'nombre' ? 'minmax(56px, auto)' : 'minmax(0, 1fr)')).join(' ')
      const rang = (el, textes) => { el.style.gridTemplateColumns = gabarit; el.replaceChildren(...textes.map((t, i) => { const s = document.createElement('span'); s.textContent = t; if (vue.cols[i].genre === 'nombre' && i) s.className = 'n'; if (vue.focus !== undefined && i && i !== vue.focus) s.classList.add('loin'); return s })) }
      rang(this.cols, vue.cols.map((c) => c.nom))
      const vieux = avant?.mode === 'table' && avant.cols.length === vue.cols.length ? new Map(avant.lignes.map((l) => [l.cle, l.c])) : null
      vue.lignes.forEach((l) => {
        const m = this.bande(l.cle), r = m.el.querySelector('.rang'); presentes.add(l.cle)
        rang(r, l.c.map((t) => t ?? 'NaN'))
        const v = vieux?.get(l.cle); if (v) l.c.forEach((t, i) => { if (t !== v[i]) r.children[i].classList.add('change') })
        this.prenable(m, l, vue)
        m.el.classList.toggle('vide', l.c.includes(null))
        m.el.classList.toggle('gagne', vue.gagne !== undefined && ((l.id === vue.gagne && isNaN(l.id)) || (vue.focus !== undefined && l.c[vue.focus] === vue.gagne)))
      })
    }
    this.bandes.forEach((m, c) => m.el.classList.toggle('partie', !presentes.has(c)))
    this.liberer(this.libre); this.signaler(this.marque); this.etiqueter(); this.placer(direct)
  },
  total(nom) {
    const v = this.vue, t = v.totaux?.get(nom)
    return t ? t.n ?? 0 : v.groupes.find((g) => g.nom === nom).cles.reduce((s, c) => s + (v.vals.get(c) ?? 0), 0)
  },
  etiqueter(but) {
    const v = this.vue, vus = new Set()
    if (v?.mode === 'piles') v.groupes.forEach((g) => {
      const p = this.pile(g.nom), n = g.cles.length, chiffre = (x) => String(Math.round(x * 100) / 100).replace('.', ','); vus.add(g.nom); p.cles = g.cles
      p.el.classList.toggle('gagne', v.gagne === g.nom); p.el.classList.toggle('cible', p === but)
      p.el.querySelector('.total').textContent = v.totaux?.get(g.nom)?.t ?? ''
      p.el.querySelector('i').textContent = p === but ? `${chiffre(this.total(g.nom))} + ${chiffre(this.total(this.tenue.nom))}` : `${n} boutique${n > 1 ? 's' : ''}`
      p.el.disabled = !this.paire || !v.vals.size; p.el.setAttribute('aria-pressed', String(this.choisie === p)); p.el.setAttribute('aria-label', `Pile ${g.nom}, ${v.vals.size ? chiffre(this.total(g.nom)) + ' pains' : n + ' boutiques'}`)
    })
    this.piles.forEach((p) => { p.el.hidden = !vus.has(p.nom) })
  },
  placer(direct) {
    const v = this.vue, L = this.boite.clientWidth, H = this.boite.clientHeight, petit = etroit.matches, buts = new Map(), PIED = petit ? 42 : 52
    if (v.mode === 'table') { const T = petit ? 22 : 30, h = Math.min((H - T) / Math.max(this.nbLignes, v.lignes.length), 62); v.lignes.forEach((l, i) => buts.set(l.cle, [0, T + i * h, L, h - (petit ? 2 : 3)])) }
    else {
      const n = v.groupes.length, ecart = petit ? 8 : 18, l = (L - ecart * (n - 1)) / n
      const echelle = (H - PIED - 4) / Math.max(this.plafond, 1, ...v.groupes.map((g) => (v.vals.size ? this.total(g.nom) : 0))), egale = Math.min(petit ? 34 : 48, (H - PIED) / 6)
      v.groupes.forEach((g, k) => {
        const p = this.pile(g.nom), brut = g.cles.reduce((s, c) => s + (v.vals.get(c) ?? 0), 0), f = v.stade === 'somme' && brut ? this.total(g.nom) / brut : 1
        p.x = k * (l + ecart); p.l = l
        let y = H - PIED
        ;[...g.cles].sort((a, b) => (v.vals.get(a) === null) - (v.vals.get(b) === null)).forEach((c) => {
          const x = v.vals.get(c), h = v.stade === 'groupe' ? egale : x === null ? (v.stade === 'hauteur' ? (petit ? 24 : 28) : 0) : x * echelle * f
          y -= h; buts.set(c, [p.x, y, l, v.stade === 'somme' ? (h ? h + 1 : 0) : Math.max(0, h - 3)])
        })
        Object.assign(p.el.style, { transform: `translate(${p.x}px,${y}px)`, width: l + 'px', height: H - y + 'px' })
      })
    }
    this.retards.forEach(clearTimeout); this.retards = []
    let i = 0
    buts.forEach((cible, c) => {
      const b = this.bandes.get(c), sec = direct || calme.matches || b.neuve
      const partir = () => { [b.x, b.y, b.l, b.h].forEach((r, k) => { sec ? r.poser(cible[k]) : r.cible = cible[k] }); b.neuve = false; this.lancer() }
      if (sec) partir(); else this.retards.push(setTimeout(partir, i * 22))
      i++
    })
    this.dessiner()
  },
  miennes(p) { return p.cles.map((c) => this.bandes.get(c)) },
  dessiner() {
    const t = this.tenue, toutes = [...this.bandes.values()]
    if (t && !t.doigt && !this.attendre && toutes.every((b) => b.ox.repos && b.oy.repos)) { t.el.classList.remove('tenue'); this.tenue = null }
    if (t && t.doigt) { const g = t.prise; this.miennes(t).forEach((m) => { const r = 24 * m.rang; m.ox.valeur = borne(m.ox.valeur, g.ox.valeur - r, g.ox.valeur + r); m.oy.valeur = borne(m.oy.valeur, g.oy.valeur - r / 3, g.oy.valeur + r / 3) }) }
    const prises = new Set(this.tenue?.cles ?? []), levees = new Set(this.choisie?.cles ?? [])
    toutes.forEach((b) => {
      const leve = levees.has(b.cle)
      b.el.style.transform = `translate(${b.x.valeur + b.ox.valeur}px,${b.y.valeur + b.oy.valeur - (leve && this.vue.mode === 'piles' ? 16 : 0)}px)`
      b.el.style.width = Math.max(0, b.l.valeur) + 'px'; b.el.style.height = Math.max(0, b.h.valeur) + 'px'
      b.el.classList.toggle('prise', leve || prises.has(b.cle))
    })
  },
  poser(source, but) {
    if (!this.paire.includes(source.nom) || !this.paire.includes(but.nom)) { this.surMessage(`${source.nom} et ${but.nom} sont deux villes différentes.`, 'Cherche plutôt deux noms presque pareils.'); return false }
    // Chaque bande partira de l'endroit et de la vitesse qu'elle avait sous le doigt.
    this.bandes.forEach((b) => { b.x.poser(b.x.valeur + b.ox.valeur); b.y.poser(b.y.valeur + b.oy.valeur); b.ox.poser(0); b.oy.poser(0) })
    this.attendre = false; this.surPose(this.paire)
    if (this.tenue) { this.tenue.el.classList.remove('tenue'); this.tenue = null }
    return true
  },
  sous(x) { return [...this.piles.values()].find((p) => !p.el.hidden && x >= p.x - 9 && x <= p.x + p.l + 9) },
  pile(nom) {
    if (this.piles.has(nom)) return this.piles.get(nom)
    const el = document.createElement('button'), p = { nom, el, x: 0, l: 0, cles: [] }, S = this
    el.className = 'pile'; el.innerHTML = '<span class="total"></span><span class="nom"><em></em><i></i></span>'; el.querySelector('em').textContent = nom
    this.boite.append(el); this.piles.set(nom, p)
    this.saisie(el, {
      prendre(e) {
        const y = e.clientY - S.boite.getBoundingClientRect().top, miennes = S.miennes(p)
        // La bande sous le doigt le suit exactement ; les autres la suivent au ressort, sans se défaire.
        const b = miennes.find((m) => y >= m.y.valeur && y <= m.y.valeur + m.h.valeur) ?? miennes[0]
        const rang = [...miennes].sort((m, n) => m.y.valeur - n.y.valeur); miennes.forEach((m) => { m.rang = Math.abs(rang.indexOf(m) - rang.indexOf(b)) }); p.prise = b
        return { ici: () => [b.ox.valeur, b.oy.valeur], b, miennes }
      },
      debut: (t) => S.lever(p, t.miennes),
      suivre(t, x, y, e) {
        t.miennes.forEach((m) => { if (m === t.b || calme.matches) { m.ox.poser(x); m.oy.poser(y) } else { m.ox.cible = x; m.oy.cible = y } })
        const but = S.sous(e.clientX - S.boite.getBoundingClientRect().left), vise = but && but !== p ? but : null
        if (vise !== S.visee) { S.visee = vise; S.etiqueter(vise) }
        S.lancer(); S.dessiner()
      },
      lacher(t, v, pose) {
        p.doigt = false; const but = pose ? S.visee : null
        S.visee = null; S.etiqueter()
        if (but && S.poser(p, but)) return
        S.rendre(t, v)
      },
      // Sans glisser : un clic (ou Entrée) prend la pile, un second la pose. Échap la repose.
      clic() {
        const a = S.choisie
        if (!a) { S.choisie = p; S.etiqueter(); S.surMessage(`Tu tiens ${nom}.`, 'Choisis la pile où la poser.') } else { S.choisie = null; S.etiqueter(); if (a !== p) S.poser(a, p); else S.surMessage() }
        S.dessiner()
      },
    })
    return p
  },
  // Un seul code pour prendre, suivre et lâcher : piles, lignes et cases s'en servent.
  saisie(el, o) {
    const S = this; let t = null, bouge = false
    el.addEventListener('pointerdown', (e) => {
      if (e.button || t || (S.tenue && S.tenue.doigt)) return
      const p = o.prendre(e), [x, y] = p.ici()
      el.setPointerCapture(e.pointerId); t = { ...p, id: e.pointerId, x0: e.clientX - x, y0: e.clientY - y, s: suivi() }; bouge = false
    })
    el.addEventListener('pointermove', (e) => {
      if (!t || e.pointerId !== t.id) return
      const x = e.clientX - t.x0, y = e.clientY - t.y0
      if (!bouge) { const [a, b] = t.ici(); if (Math.hypot(x - a, y - b) < 5) return; bouge = true; o.debut(t) }
      t.s.noter(e.clientX, e.clientY); o.suivre(t, x, y, e)
    })
    const fin = (e) => { if (!t || e.pointerId !== t.id) return; const p = t, v = p.s.v; t = null; if (bouge) o.lacher(p, v, e.type === 'pointerup') }
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin)
    el.addEventListener('click', () => { if (bouge) { bouge = false; return } o.clic() })
  },
  lever(p, miennes) {
    if (this.tenue && this.tenue !== p) { this.tenue.el.classList.remove('tenue'); this.bandes.forEach((m) => { if (!miennes.includes(m)) { m.ox.poser(0); m.oy.poser(0) } }) }
    this.reposer(); this.tenue = p; p.doigt = true; p.el.classList.add('tenue')
  },
  rendre(t, v) { t.b.ox.vitesse = v.x; t.b.oy.vitesse = v.y; t.miennes.forEach((m) => { m.ox.cible = m.oy.cible = 0 }); this.lancer() },
  // Ce qui était pris au clic est reposé, sans rien dire.
  reposer() { this.choisie = null; this.boite.querySelectorAll('.poignee[aria-pressed="true"], .case[aria-pressed="true"]').forEach((e) => e.setAttribute('aria-pressed', 'false')) },
  // Le 0 dont parle l'indice reste marqué tant qu'il est là.
  signaler(cle) { this.marque = cle ?? null; this.boite?.querySelectorAll('.case').forEach((e) => e.classList.toggle('marque', cle !== null && cle !== undefined && this.bandes.get(cle)?.el.contains(e) && e.textContent === '0')) },
  // Les lignes et les cases ne se prennent qu'une fois le code exécuté.
  liberer(oui) {
    this.libre = oui; this.boite?.classList.toggle('libre', oui && !!this.geste); let n = 0
    if (this.vue?.mode === 'table') this.vue.lignes.forEach((l) => { const e = this.bandes.get(l.cle)?.el.querySelector('.poignee, .case'); if (e) { e.disabled = !oui; e.tabIndex = n++ ? -1 : 0 } })
  },
  prenable(m, l, vue) {
    m.ligne = l
    if (this.geste === 'ligne') {
      if (!m.poignee) { const el = m.poignee = document.createElement('button'); el.className = 'poignee'; el.innerHTML = '<i></i>'; el.setAttribute('aria-pressed', 'false'); m.el.append(el); this.ligne(m, el) }
      m.poignee.setAttribute('aria-label', `Ligne ${l.c.map((t) => t ?? 'vide').join(', ')}`)
    } else if (this.geste === 'case') {
      const k = vue.cols.findIndex((c) => c.nom === this.colonne), vieux = m.el.querySelector('.rang').children[k]
      if (k < 0 || l.c[k] === null) return
      const el = document.createElement('button'), j = document.createElement('span'); el.className = vieux.className + ' case'; j.className = 'jeton'; j.textContent = l.c[k]; el.append(j); el.setAttribute('aria-pressed', 'false'); el.setAttribute('aria-label', `${l.c[k]}, ${l.c[0]}`)
      vieux.replaceWith(el); this.case(m, el, j, k)
    }
  },
  ligne(m, el) {
    const S = this, p = { el, get nom() { return m.ligne.c[0] }, cles: [m.cle], prise: m }; let visee = null
    const viser = (b) => { if (b === visee) return; visee?.el.classList.remove('vise'); visee = b; b?.el.classList.add('vise') }
    p.poser = (but) => {
      S.bandes.forEach((b) => { b.y.poser(b.y.valeur + b.oy.valeur); b.x.poser(b.x.valeur + b.ox.valeur); b.ox.poser(0); b.oy.poser(0) })
      if (S.surDouble(m.ligne, but.ligne)) { el.classList.remove('tenue'); S.tenue = null; return true }
      return false
    }
    S.saisie(el, {
      prendre() { m.rang = 0; return { ici: () => [m.ox.valeur, m.oy.valeur], b: m, miennes: [m] } },
      debut: (t) => S.lever(p, t.miennes),
      suivre(t, x, y, e) {
        m.ox.poser(x); m.oy.poser(y); const h = e.clientY - S.boite.getBoundingClientRect().top
        viser([...S.bandes.values()].find((b) => b !== m && !b.el.classList.contains('partie') && h >= b.y.valeur && h < b.y.valeur + b.h.valeur + 3) ?? null); S.dessiner()
      },
      lacher(t, v, pose) {
        p.doigt = false; const but = pose ? visee : null; viser(null)
        if (but && S.memes(m, but)) { p.poser(but); return }
        if (but) S.surDouble(m.ligne, but.ligne)
        S.rendre(t, v)
      },
      clic() {
        const a = S.choisie; S.reposer()
        if (!a) { S.choisie = p; el.setAttribute('aria-pressed', 'true'); S.surMessage(`Tu tiens la ligne ${p.nom}.`, 'Choisis la ligne où la poser.') } else if (a === p) S.surMessage(); else S.surDouble(a.prise.ligne, m.ligne)
        S.dessiner()
      },
    })
  },
  memes: (a, b) => a.ligne.c.join('|') === b.ligne.c.join('|'),
  case(m, el, jeton, k) {
    const S = this, x = ressort(300, 26), y = ressort(300, 26), o = ressort(300, 30, 1), p = { el, cles: [], prise: null }
    const lancer = moteur([x, y, o], () => { jeton.style.transform = `translate(${x.valeur}px,${y.valeur}px)`; jeton.style.opacity = borne(o.valeur); if (x.repos && y.repos && S.tenue !== p) m.el.classList.remove('sort') })
    const retirer = () => { const ok = S.surRetire(m.ligne, k); if (ok) { o.cible = 0; lancer() } return ok }
    S.saisie(el, {
      prendre: () => ({ ici: () => [x.valeur, y.valeur] }),
      debut() { S.lever(p, []); m.el.classList.add('sort') },
      suivre(t, a, b) { x.poser(a); y.poser(b); jeton.style.transform = `translate(${a}px,${b}px)` },
      lacher(t, v, pose) {
        p.doigt = false; S.tenue = null; el.classList.remove('tenue')
        const dehors = Math.abs(y.valeur) > m.h.valeur * .8 || Math.abs(x.valeur) > 70 || Math.hypot(v.x, v.y) > 700
        if (pose && dehors && retirer()) return
        x.vitesse = v.x; y.vitesse = v.y; x.cible = y.cible = 0; lancer()
      },
      clic() {
        const a = S.choisie; S.reposer(); S.dessiner()
        if (a === p) { retirer(); return }
        S.choisie = p; el.setAttribute('aria-pressed', 'true'); S.surMessage(`Tu tiens le ${jeton.textContent} de ${m.ligne.c[0]}.`, 'Clique encore dessus pour l\'effacer.')
      },
    })
  },
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && Scene.choisie) { Scene.reposer(); Scene.etiqueter(); Scene.dessiner(); Scene.surMessage() }
  // Les flèches passent d'une ligne à l'autre : un seul arrêt de tabulation pour toute la liste.
  const ici = e.target.closest?.('.poignee, .case'); if (!ici || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
  const l = Scene.vue.lignes.map((x) => Scene.bandes.get(x.cle).el.querySelector('.poignee, .case')).filter(Boolean), v = l[l.indexOf(ici) + (e.key === 'ArrowDown' ? 1 : -1)]
  e.preventDefault(); if (v) { ici.tabIndex = -1; v.tabIndex = 0; v.focus() }
})
