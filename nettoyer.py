# Ajout au lecteur app/traceur.py, sans le modifier : .index, .values et .unique() rendent une liste, et non une seule valeur.
import numpy as np
_decrire = decrire
def decrire(v):
    return {"type": "liste"} if isinstance(v, (pd.Index, np.ndarray)) else _decrire(v)
