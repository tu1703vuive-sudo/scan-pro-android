#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo 'Install Node.js first (Termux: pkg install nodejs-lts)'; exit 1; }
if [ ! -f app/pdf-vendor/pdf.min.mjs ]; then
  echo 'Installing PDF Toolkit libraries for local use...'
  npm run vendor:pdf || echo 'PDF Toolkit installation failed. Scan and OCR still available.'
fi
echo 'Open http://127.0.0.1:1455/ in Chrome on this phone. Keep Termux running.'
exec node local/server.mjs
