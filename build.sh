#!/usr/bin/env bash
# Production build for GitHub Pages (branch prod/v2, folder /docs).
set -euo pipefail

BASE_HREF="${BASE_HREF:-https://k11-bp.github.io/ng-qr-code-generator/}"

rm -rf docs
npx ng build --configuration production --base-href "$BASE_HREF" --output-path=docs
mv docs/browser/* docs/
rmdir docs/browser
touch docs/.nojekyll
