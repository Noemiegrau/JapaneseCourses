#!/bin/bash
# Double-cliquez sur ce fichier pour démarrer 日本語 90 jours sur ce Mac et l'ouvrir aux appareils du même Wi-Fi.
# Options :  ./Lancer.command --port 8095      (autre port)
#            ./Lancer.command --sans-navigateur
cd "$(dirname "$0")" || exit 1

fermer() { echo; read -r -p "Appuyez sur Entrée pour fermer."; exit "${1:-1}"; }

# --- trouver Node.js (version 24 ou plus) : celui du terminal, de nvm, de Homebrew ---
node_ok() { command -v "$1" >/dev/null 2>&1 && "$1" -e 'process.exit(+process.versions.node.split(".")[0] >= 24 ? 0 : 1)' 2>/dev/null; }
NODE=""
if node_ok node; then NODE="$(command -v node)"; fi
if [ -z "$NODE" ] && [ -d "$HOME/.nvm/versions/node" ]; then
  for d in $(ls -1 "$HOME/.nvm/versions/node" | sort -t. -k1.2,1n -k2,2n -k3,3n -r); do
    if node_ok "$HOME/.nvm/versions/node/$d/bin/node"; then NODE="$HOME/.nvm/versions/node/$d/bin/node"; break; fi
  done
fi
if [ -z "$NODE" ]; then
  for n in /opt/homebrew/bin/node /usr/local/bin/node; do if node_ok "$n"; then NODE="$n"; break; fi; done
fi
if [ -z "$NODE" ]; then
  echo "Node.js (version 24 ou plus) est introuvable."
  echo "Installez-le depuis https://nodejs.org (bouton « LTS »), puis relancez ce fichier."
  fermer 1
fi
export PATH="$(dirname "$NODE"):$PATH"

# --- première fois : installer les bibliothèques ---
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Installation des bibliothèques (une minute, la première fois)…"
  npm install --no-audit --no-fund || { echo "L'installation a échoué. Vérifiez la connexion internet."; fermer 1; }
fi

# --- compiler l'interface si elle manque ou si le code a changé ---
besoin=0
[ -f dist/index.html ] || besoin=1
if [ "$besoin" = 0 ] && [ -n "$(find src index.html vite.config.ts package.json public -newer dist/index.html -type f -print -quit 2>/dev/null)" ]; then besoin=1; fi
if [ "$besoin" = 1 ]; then
  echo "Préparation de l'interface…"
  npm run build --silent || { echo "La préparation de l'interface a échoué."; fermer 1; }
fi

"$NODE" src/server/index.ts "$@"
code=$?
[ "$code" = 0 ] || fermer "$code"
