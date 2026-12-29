# Le dessin de « Voir ». La ligne de la personne passe par executer() (app/traceur.py) : c'est elle qui trace.
# Ensuite on habille la figure (couleurs, mois en français, marges) et on rend la place exacte de chaque jour.
import matplotlib
matplotlib.use("svg")
import matplotlib.pyplot as plt
import numpy as np
COURT = "janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.".split()
matplotlib.rcParams.update({"svg.fonttype": "none", "font.family": "sans-serif", "figure.dpi": 72, "savefig.dpi": 72, "path.simplify": False})

def tracer(code, cadre):
    c = json.loads(cadre); w, h, corps = c["w"], c["h"], c["corps"]
    plt.close("all")
    matplotlib.rcParams.update({"figure.figsize": (w / 72, h / 72), "font.size": corps})
    r = json.loads(executer(code, "True"))
    if not r["ok"] or not plt.get_fignums(): return json.dumps(r, ensure_ascii=False)
    fig, ax = plt.gcf(), plt.gca()
    ax.set_position([c["g"] / w, c["b"] / h, 1 - (c["g"] + c["d"]) / w, 1 - (c["b"] + c["t"]) / h])
    fig.patch.set_alpha(0); ax.patch.set_alpha(0); ax.grid(False); ax.set_xlabel(""); ax.set_ylabel(""); ax.set_title("")
    ax.minorticks_off()
    ax.text(0, 1 + 8 / (h - c["b"] - c["t"]), "pains" if ax.lines else "jours", transform=ax.transAxes, ha="right", va="bottom", color=c["pale"], fontsize=corps)
    for s in ax.spines.values(): s.set_visible(False)
    ax.spines["bottom"].set_visible(True); ax.spines["bottom"].set_color(c["pale"])
    d = {"genre": None}
    if ax.lines:
        l = ax.lines[0]; l.set_color("#ffffff"); l.set_linewidth(c["trait"]); l.set_gid("trace")
        X, Y = np.asarray(l.get_xdata(orig=False), float), np.asarray(l.get_ydata(orig=False), float)
        ax.set_xlim(X[0], X[-1])
        jours = pd.date_range("2024-04-01", periods=len(X)); k = [i for i, j in enumerate(jours) if j.day == 1 and j.month in (1, 7)]
        ax.set_xticks([X[i] for i in k], [COURT[jours[i].month - 1] + (f" {jours[i].year}" if jours[i].month == 1 or not c["court"] else "") for i in k], rotation=0, ha="center")
        d = {"genre": "plot", "x0": float(X[0])}
    elif ax.patches:
        for i, p in enumerate(ax.patches): p.set_facecolor("#ffffff"); p.set_edgecolor(c["fond"]); p.set_linewidth(2); p.set_gid(f"barre{i}")
        x1 = ax.get_xticks(); x1 = [v for v in x1 if ax.get_xlim()[0] <= v <= ax.get_xlim()[1]]; x1 = x1[::-1][::2][::-1] if w < 420 else x1; ax.set_xticks(x1, [f"{v:.0f}" + (" pains" if v == x1[-1] else "") for v in x1])
        d = {"genre": "hist"}
    ax.tick_params(colors=c["pale"], length=0, pad=8, labelsize=corps)
    fig.canvas.draw()
    if d["genre"] == "plot":
        P = ax.transData.transform(np.column_stack([X, Y])); d["pts"] = [[round(float(a), 1), round(h - float(b), 1)] for a, b in P]
    if d["genre"] == "hist":
        d["barres"] = []
        for p in ax.patches:
            (a, b), (e, f) = ax.transData.transform([[p.get_x(), 0], [p.get_x() + p.get_width(), p.get_height()]])
            d["barres"].append({"de": float(p.get_x()), "a": float(p.get_x() + p.get_width()), "n": int(p.get_height()), "x": round(float(a), 1), "l": round(float(e - a), 1), "y": round(h - float(f), 1), "bas": round(h - float(b), 1)})
    s = io.StringIO(); fig.savefig(s, format="svg", transparent=True); plt.close("all")
    t = s.getvalue(); d["svg"] = t[t.index("<svg"):]
    r["dessin"] = d
    return json.dumps(r, ensure_ascii=False)

# À blanc : matplotlib construit ses polices et ses axes maintenant, pas pendant la première réponse.
_c = json.dumps({"w": 400, "h": 200, "corps": 14, "g": 40, "d": 10, "b": 30, "t": 10, "pale": "#ffffff", "fond": "#000000", "court": False, "trait": 1.5})
for _m in ("plot", "hist"): tracer(f'pd.Series(range(900), index=pd.date_range("2024-04-01", periods=900)).{_m}()', _c)
