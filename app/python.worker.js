'use strict'
// Python tourne ici, à part : l'écran ne se fige jamais.
const SOURCE = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/'
let py, executer, recu = 0, dernierEnvoi = 0, phase = 'python'
const avance = (force) => { const t = performance.now(); if (force || t - dernierEnvoi > 60) { dernierEnvoi = t; postMessage({ quoi: 'avance', recu, phase }) } }
// Chaque morceau de fichier reçu est compté : la jauge montre un vrai chargement, jamais une durée inventée.
const chercher = self.fetch.bind(self)
self.fetch = async (...a) => {
  const r = await chercher(...a)
  if (!r.ok || !r.body) return r
  const compte = new TransformStream({ transform(m, suite) { recu += m.byteLength; avance(); suite.enqueue(m) } })
  return new Response(r.body.pipeThrough(compte), { status: r.status, headers: r.headers })
}
const pret = (async () => {
  importScripts(SOURCE + 'pyodide.js')
  py = await loadPyodide({ indexURL: SOURCE })
  phase = 'pandas'; avance(true)
  await py.loadPackage('pandas')
  phase = 'demarre'; avance(true)
  const r = await chercher('traceur.py?v=7')
  if (!r.ok) throw new Error('traceur absent')
  py.runPython(await r.text())
  executer = py.globals.get('executer')
  // La preuve vient de Python lui-même : il donne sa version et celle de pandas.
  return JSON.parse(py.runPython('json.dumps([sys.version.split()[0], pd.__version__])'))
})()
pret.then(([python, pandas]) => postMessage({ quoi: 'pret', python, pandas, recu }), (e) => postMessage({ quoi: 'panne', message: String(e) }))
onmessage = async ({ data }) => {
  try { await pret } catch { return }
  postMessage({ quoi: 'debut', id: data.id })
  py.FS.writeFile(data.fichier, data.csv)
  postMessage({ quoi: 'fin', id: data.id, resultat: JSON.parse(executer(data.code, data.juge)) })
}
