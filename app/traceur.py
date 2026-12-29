# Execute le code de l'etudiant une seule fois, et note l'etat des donnees apres chaque ligne.
import ast, copy, io, json, sys, traceback, warnings
import pandas as pd

NOM = "<ton code>"

def genre(s):
    if pd.api.types.is_bool_dtype(s): return "texte"
    if pd.api.types.is_numeric_dtype(s): return "nombre"
    return "date" if pd.api.types.is_datetime64_any_dtype(s) else "texte"

MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()

def texte(v):
    if v is None or v is pd.NaT or (isinstance(v, float) and v != v): return None
    if isinstance(v, pd.Timestamp): return f"{v.day}{'er' if v.day == 1 else ''} {MOIS[v.month - 1]} {v.year}"
    if hasattr(v, "item"): v = v.item()
    if isinstance(v, float): return (str(int(v)) if v == int(v) else f"{v:.2f}".rstrip("0")).replace(".", ",") if abs(v) != float("inf") else str(v)
    return str(v)

def ids(index):
    vus, sortie = {}, []
    for i in index:
        n = vus[i] = vus.get(i, 0) + 1
        sortie.append(str(i) if n == 1 else f"{i}#{n}")
    return sortie

def decrire(v):
    if isinstance(v, pd.DataFrame):
        t = v.head(40)
        cols = [{"nom": str(c), "genre": genre(t.iloc[:, k])} for k, c in enumerate(t.columns)]
        lignes = [{"id": i, "c": [texte(x) for x in l]} for i, l in zip(ids(t.index), t.itertuples(index=False, name=None))]
        if v.index.name:
            cols.insert(0, {"nom": str(v.index.name), "genre": "texte"})
            for l in lignes: l["c"].insert(0, l["id"])
        return {"type": "table", "cols": cols, "lignes": lignes, "total": len(v)}
    if isinstance(v, pd.Series):
        t = v.head(40)
        n = pd.api.types.is_numeric_dtype(t) and not pd.api.types.is_bool_dtype(t)
        return {"type": "serie", "nom": str(v.name), "genre": genre(t), "v": [{"id": i, "t": texte(x), "n": float(x) if n and x == x else None} for i, x in zip(ids(t.index), t)]}
    if isinstance(v, (pd.core.groupby.DataFrameGroupBy, pd.core.groupby.SeriesGroupBy)):
        s = isinstance(v, pd.core.groupby.SeriesGroupBy)
        d = {"type": "groupes", "col": str(v.obj.name) if s else None, "g": [{"nom": str(k), "ids": [str(i) for i in g]} for k, g in v.groups.items()]}
        if s and pd.api.types.is_numeric_dtype(v.obj): d["v"] = {str(i): (float(x) if x == x else None) for i, x in v.obj.items()}
        return d
    if v is None or callable(v) or type(v).__name__ == "module": return None
    if isinstance(v, (str, int, float, bool, pd.Timestamp)) or hasattr(v, "item") or v is pd.NaT:
        return {"type": "valeur", "t": texte(v) if texte(v) is not None else "NaN", "texte": isinstance(v, str)}
    return {"type": "autre", "t": repr(v)[:200]}

def racine(n):
    while isinstance(n, (ast.Attribute, ast.Subscript)): n = n.value
    return n.id if isinstance(n, ast.Name) else None

def executer(code, juge):
    env, etapes, sortie = {"pd": pd, "__name__": "__main__"}, [], io.StringIO()
    dit = []
    def noter(ligne, v):
        d = decrire(v)
        if d: etapes.append({"ligne": ligne, "etat": d})
    def montrer(*a, **k):
        dit.append(a[0] if len(a) == 1 else None)
        print(*a, **{**k, "file": sortie})
    env["print"] = montrer
    def noter_df(ligne):
        if isinstance(env.get("df"), pd.DataFrame): noter(ligne, env["df"])
    def evaluer(n):
        # On ne coupe que la chaine principale : df puis .groupby(...) puis ["pains"]. Jamais l'interieur des parentheses.
        maillons, r = [], n
        while True:
            if isinstance(r, ast.Call) and isinstance(r.func, ast.Attribute): maillons.append(r); r = r.func.value
            elif isinstance(r, (ast.Attribute, ast.Subscript)): maillons.append(r); r = r.value
            else: break
        def calcul(x): return eval(compile(ast.fix_missing_locations(ast.Expression(x)), NOM, "eval"), env)
        v = calcul(r); noter(r.end_lineno, v)
        for m in reversed(maillons):
            m2 = copy.copy(m); avant = ast.copy_location(ast.Name("__v", ast.Load()), r); env["__v"] = v
            if isinstance(m, ast.Call): m2.func = copy.copy(m.func); m2.func.value = avant
            else: m2.value = avant
            v = calcul(m2); noter(m.end_lineno, v)
        env.pop("__v", None)
        return v
    ancien, resultat, dernier = sys.stdout, None, False
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            arbre = ast.parse(code, NOM)
            for n in arbre.body:
                dernier = isinstance(n, ast.Expr)
                if dernier:
                    x = n.value
                    # print(...) autour de la reponse : on suit ce qu'il y a dedans.
                    if isinstance(x, ast.Call) and isinstance(x.func, ast.Name) and x.func.id == "print" and len(x.args) == 1 and not x.keywords and not isinstance(x.args[0], ast.Starred): x = x.args[0]
                    resultat = evaluer(x)
                    # Une methode qui ne rend rien (inplace=True) a pu changer df sur place.
                    if resultat is None: noter_df(n.end_lineno)
                elif isinstance(n, ast.Assign):
                    env["__r"] = evaluer(n.value); m = copy.copy(n); m.value = ast.copy_location(ast.Name("__r", ast.Load()), n.value)
                    exec(compile(ast.fix_missing_locations(ast.Module([m], [])), NOM, "exec"), env); env.pop("__r")
                    if any(racine(t) == "df" for t in n.targets): noter_df(n.end_lineno)
                else:
                    exec(compile(ast.Module([n], []), NOM, "exec"), env)
                    if isinstance(n, (ast.AugAssign, ast.For, ast.If, ast.While, ast.With, ast.Delete)): noter_df(n.end_lineno)
            if dernier and resultat is None and dit: resultat = dit[-1]
            juste = False
            if dernier and resultat is not None:
                try: juste = bool(eval(juge, {"r": resultat, "pd": pd}))
                except Exception: juste = False
        fin = decrire(resultat) if dernier else None
        return json.dumps({"ok": True, "etapes": etapes, "fin": fin, "juste": juste, "sortie": sortie.getvalue()[:2000]}, ensure_ascii=False)
    except BaseException as e:
        ligne = getattr(e, "lineno", None) if isinstance(e, SyntaxError) else None
        if ligne is None:
            for f in traceback.extract_tb(e.__traceback__):
                if f.filename == NOM: ligne = f.lineno
        return json.dumps({"ok": False, "etapes": etapes, "erreur": {"type": type(e).__name__, "message": str(getattr(e, "msg", None) or e)[:400], "ligne": ligne}}, ensure_ascii=False)
