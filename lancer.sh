#!/usr/bin/env bash
# =====================================================
#  GCI Academy — lanceur
#  Démarre un petit serveur local et ouvre l'app dans le navigateur.
# =====================================================
cd "$(dirname "$0")" || exit 1

PORT=8088
URL="http://localhost:$PORT/index.html"

echo "=================================================="
echo "  🎓  GCI ACADEMY — Parcours Data Science"
echo "=================================================="
echo "  Démarrage du serveur sur $URL"
echo "  (Laisse cette fenêtre ouverte pendant que tu travailles.)"
echo "  Pour arrêter : Ctrl + C"
echo "=================================================="

# Ouvre le navigateur après 1,5 s (en arrière-plan)
( sleep 1.5; xdg-open "$URL" >/dev/null 2>&1 || true ) &

# Lance le serveur (Python est déjà sur ta machine)
python3 -m http.server "$PORT"
