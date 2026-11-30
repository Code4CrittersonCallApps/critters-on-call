#!/bin/bash
# Renders play/game-brochure.html -> PDF (2 pages, 11x8.5in tri-fold) + PNG previews
set -e
cd "$(dirname "$0")"
google-chrome --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf=game-brochure.pdf game-brochure.html 2>/dev/null
mkdir -p png
pdftoppm -r 200 -png game-brochure.pdf png/game-brochure
mv png/game-brochure-1.png png/game-brochure-outside.png
mv png/game-brochure-2.png png/game-brochure-inside.png
pdfinfo game-brochure.pdf | rg 'Pages|Page size'
