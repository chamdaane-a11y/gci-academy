/* =====================================================
   pyodide-runner.js — exécute du Python dans le navigateur
===================================================== */
const PyRunner = (function () {
    let pyodide = null;
    let ready = false;
    const loadedPkgs = new Set();

    async function boot(onProgress) {
        onProgress && onProgress(15, 'Téléchargement de Python (Pyodide)…');
        pyodide = await loadPyodide({
            stdout: () => {},
            stderr: () => {},
        });
        onProgress && onProgress(70, 'Configuration de l\'environnement…');
        // Capture de print() vers une variable JS
        await pyodide.runPythonAsync(`
import sys, io
class _Catch(io.StringIO):
    pass
`);
        ready = true;
        onProgress && onProgress(100, 'Prêt !');
        return pyodide;
    }

    // Charge à la demande les paquets lourds (numpy, pandas, matplotlib, scikit-learn)
    async function ensurePackages(pkgs) {
        if (!pkgs || !pkgs.length) return;
        const need = pkgs.filter(p => !loadedPkgs.has(p));
        if (!need.length) return;
        await pyodide.loadPackage(need);
        need.forEach(p => loadedPkgs.add(p));
    }

    /**
     * Exécute du code utilisateur.
     * Renvoie { ok, output, image, error }
     */
    async function run(userCode, opts = {}) {
        if (!ready) return { ok: false, output: '', error: 'Environnement pas encore prêt.' };
        await ensurePackages(opts.packages);

        const usesPlot = /matplotlib|plt\.|seaborn|sns\./.test(userCode);
        if (usesPlot) await ensurePackages(['matplotlib']);

        // Prépare la capture de stdout + figure matplotlib
        const setup = `
import sys, io, base64, traceback
_stdout = io.StringIO()
_old = sys.stdout
sys.stdout = _stdout
_img_b64 = ""
_err = ""
try:
${userCode.split('\n').map(l => '    ' + l).join('\n')}
${usesPlot ? `
    try:
        import matplotlib
        matplotlib.use('AGG')
        import matplotlib.pyplot as _plt
        if _plt.get_fignums():
            _buf = io.BytesIO()
            _plt.savefig(_buf, format='png', dpi=110, bbox_inches='tight', facecolor='white')
            _plt.close('all')
            _img_b64 = base64.b64encode(_buf.getvalue()).decode()
    except Exception:
        pass
` : ''}
except Exception:
    _err = traceback.format_exc()
finally:
    sys.stdout = _old
`;
        try {
            await pyodide.runPythonAsync(setup);
            const out = pyodide.globals.get('_stdout').getvalue();
            const img = pyodide.globals.get('_img_b64');
            const err = pyodide.globals.get('_err');
            return { ok: !err, output: out || '', image: img || '', error: err || '' };
        } catch (e) {
            return { ok: false, output: '', error: String(e) };
        }
    }

    /**
     * Vérifie un exercice : exécute le code utilisateur, puis le test (asserts).
     * Renvoie { passed, message, output }
     */
    async function check(userCode, testCode, opts = {}) {
        if (!ready) return { passed: false, message: 'Environnement pas prêt.' };
        await ensurePackages(opts.packages);
        const wrap = `
import sys, io, traceback
_stdout = io.StringIO(); _old = sys.stdout; sys.stdout = _stdout
_verdict = "OK"; _msg = ""
try:
${userCode.split('\n').map(l => '    ' + l).join('\n')}
    # --- tests ---
${(testCode || '').split('\n').map(l => '    ' + l).join('\n')}
except AssertionError as _e:
    _verdict = "KO"; _msg = str(_e) or "Le résultat ne correspond pas à l'attendu."
except Exception:
    _verdict = "ERR"; _msg = traceback.format_exc()
finally:
    sys.stdout = _old
`;
        try {
            await pyodide.runPythonAsync(wrap);
            const verdict = pyodide.globals.get('_verdict');
            const msg = pyodide.globals.get('_msg');
            const out = pyodide.globals.get('_stdout').getvalue();
            return { passed: verdict === 'OK', verdict, message: msg || '', output: out || '' };
        } catch (e) {
            return { passed: false, verdict: 'ERR', message: String(e), output: '' };
        }
    }

    return { boot, run, check, isReady: () => ready };
})();
