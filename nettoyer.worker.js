'use strict'
// Moteur de « Nettoyer les données » (29 décembre 2026) : le Python de l'ancien module, plus nettoyer.py. app/ n'est pas modifié.
const SOURCE = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/'
let py, executer, recu = 0, dernierEnvoi = 0
const avance = (force) => { const t = performance.now(); if (force || t - dernierEnvoi > 60) { dernierEnvoi = t; postMessage({ quoi: 'avance', recu }) } }
const chercher = self.fetch.bind(self)
self.fetch = async (...a) => {
  const r = await chercher(...a)
  if (!r.ok || !r.body) return r
  const compte = new TransformStream({ transform(m, suite) { recu += m.byteLength; avance(); suite.enqueue(m) } })
  return new Response(r.body.pipeThrough(compte), { status: r.status, headers: r.headers })
}
const lire = async (f) => { const r = await chercher(f); if (!r.ok) throw new Error(f + ' absent'); return r.text() }
const pret = (async () => {
  importScripts(SOURCE + 'pyodide.js')
  py = await loadPyodide({ indexURL: SOURCE })
  await py.loadPackage('pandas')
  avance(true)
  py.runPython(await lire('app/traceur.py?v=7')); py.runPython(await lire('nettoyer.py?v=1'))
  executer = py.globals.get('executer')
})()
pret.then(() => postMessage({ quoi: 'pret', recu }), (e) => postMessage({ quoi: 'panne', message: String(e) }))
onmessage = async ({ data }) => {
  try { await pret } catch { return }
  postMessage({ quoi: 'debut', id: data.id })
  py.FS.writeFile(data.fichier, data.csv)
  postMessage({ quoi: 'fin', id: data.id, resultat: JSON.parse(executer(data.code, data.juge)) })
}
