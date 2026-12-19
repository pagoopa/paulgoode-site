#!/bin/zsh
# Double-click in Finder to open the Posts app for paulgoode.com.
# It opens the editor in your browser; keep this window open while you write.
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then . "$NVM_DIR/nvm.sh"; nvm use 22 >/dev/null 2>&1 || true; fi
[ -d node_modules ] || npm install
if [ "$(git rev-parse --abbrev-ref HEAD)" = "main" ]; then node tools/posts/sync.mjs before-pull || true; git pull --quiet --rebase --autostash origin main || echo "(Could not get the latest from GitHub; carrying on.)"; fi
npm run posts
