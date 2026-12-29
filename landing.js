'use strict'
// Commun aux trois landings. Aucune bibliothèque : chaque état est une fonction directe du défilement.
const fr = (n, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/\u202f/g, '\u00a0')
const doux = (t) => { t = borne(t); return t * t * (3 - 2 * t) }
$('#debute')?.addEventListener('click', () => { $('.note').textContent = 'Cet essai s\'arrête ici\u00a0: la première leçon sera dessinée après votre choix.' })
// Une image par défilement au plus, et un nouveau calcul quand la taille ou les polices changent.
function suivre(mesurer, dessiner) {
  let prevu = false
  const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; dessiner(scrollY) }) } }
  const refaire = () => { mesurer(); dessiner(scrollY) }
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', refaire); document.fonts.ready.then(refaire); refaire()
}
// Netteté : la toile suit la densité de l'écran, plafonnée à 2.
function toile(c, l, h) { const d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(l * d); c.height = Math.round(h * d); c.style.width = l + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return x }
