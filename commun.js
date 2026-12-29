'use strict'
const $ = (c) => document.querySelector(c), $$ = (c) => [...document.querySelectorAll(c)]
const calme = matchMedia('(prefers-reduced-motion: reduce)'), etroit = matchMedia('(max-width: 899px)')
const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
// Ressorts du labo (comp-carte-designbookmark, comp-bouton-action-designbookmark) : même calcul que la réservation.
function ressort(raideur, amortissement, depart = 0) {
  return {
    valeur: depart, vitesse: 0, cible: depart,
    get repos() { return Math.abs(this.valeur - this.cible) < 0.001 && Math.abs(this.vitesse) < 0.01 },
    pas(dt) {
      const h = Math.min(dt, 1 / 30) / 4
      for (let i = 0; i < 4; i++) { this.vitesse += (-raideur * (this.valeur - this.cible) - amortissement * this.vitesse) * h; this.valeur += this.vitesse * h }
      if (this.repos) this.poser(this.cible)
    },
    poser(v) { this.valeur = this.cible = v; this.vitesse = 0 },
  }
}
function moteur(ressorts, dessiner) {
  let avant = null, tourne = false
  function image(t) {
    const dt = avant === null ? 1 / 60 : (t - avant) / 1000
    avant = t; ressorts.forEach((r) => r.pas(dt)); dessiner()
    if (ressorts.some((r) => !r.repos)) requestAnimationFrame(image); else { tourne = false; avant = null }
  }
  return () => {
    if (calme.matches) { ressorts.forEach((r) => r.poser(r.cible)); dessiner() } else if (!tourne) { tourne = true; requestAnimationFrame(image) }
  }
}
// Vitesse du doigt sur les 80 dernières millisecondes, en pixels par seconde.
function suivi() {
  let points = []
  return {
    noter(x, y) { const t = performance.now(); points.push({ x, y, t }); points = points.filter((p) => t - p.t < 80) },
    vider() { points = [] },
    get v() { const t = performance.now(), p = points.filter((q) => t - q.t < 80); if (p.length < 2) return { x: 0, y: 0 }; const a = p[0], b = p.at(-1), d = Math.max(1, b.t - a.t) / 1000; return { x: (b.x - a.x) / d, y: (b.y - a.y) / d } },
  }
}
// La vraie réservation : on retire seulement son fond bleu, pour ne pas voir une boîte dans la page.
$$('.vraie').forEach((f) => {
  const nu = () => { const d = f.contentDocument; if (!d || !d.querySelector('.carte') || d.querySelector('#nu')) return; const s = d.createElement('style'); s.id = 'nu'; new f.contentWindow.ResizeObserver(() => document.documentElement.style.setProperty('--carte', Math.max(740, d.querySelector('.carte').offsetHeight + 40) + 'px')).observe(d.querySelector('.carte')); s.textContent = 'html,body{background:transparent!important;scrollbar-width:none}body>:not(main):not(script),.scene>:not(.carte){display:none!important}.scene{min-height:0!important;place-items:start center!important}'; d.head.append(s) }
  f.addEventListener('load', nu); nu()
})
$('.copier')?.addEventListener('click', async (e) => {
  const b = e.currentTarget
  try { await navigator.clipboard.writeText($('.ecrire strong').textContent); b.textContent = 'Adresse copiée' } catch { getSelection().selectAllChildren($('.ecrire strong')); b.textContent = 'Adresse sélectionnée, copiez-la' }
  setTimeout(() => { b.textContent = "Copier l'adresse" }, 2000)
})
