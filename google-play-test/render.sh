#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p png
rm -f flyer.pdf png/flyer.png png/flyer-tmp-1.png
google-chrome --headless=new --no-sandbox --disable-gpu --allow-file-access-from-files \
  --no-pdf-header-footer \
  --print-to-pdf="$PWD/flyer.pdf" \
  "file://$PWD/flyer.html"
pdftoppm -r 200 -png flyer.pdf png/flyer-tmp
mv png/flyer-tmp-1.png png/flyer.png
zbarimg --raw png/flyer.png
pdfinfo flyer.pdf
