#!/bin/bash
# Build the Shopify theme files from the site code: the app bundle, the style sheet and one pre-rendered snippet per page.
# Run from anywhere: bash shopify-site/build/make.sh   (needs `npm ci` and `npm i --no-save esbuild` in the repo root first)
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="${UF_WORK:-/tmp/uf-work}"
rm -rf "$WORK" && mkdir -p "$WORK/out" && ln -s "$ROOT/shopify-site/build" "$WORK/src" && ln -s "$ROOT/node_modules" "$WORK/node_modules" && cp "$ROOT/shopify-site/build/build.mjs" "$WORK/"
(cd "$WORK" && UF_SRC="$ROOT/src" node build.mjs && node /tmp/ssr.cjs "$WORK/html")
cp "$WORK/out/unfelt-app.js" "$ROOT/shopify-site/assets/unfelt-app.js"
cat "$ROOT/src/app/site.css" "$ROOT/shopify-site/build/extra.css" | (cd "$ROOT" && npx esbuild --loader=css --minify) > "$ROOT/shopify-site/assets/unfelt-site.css"
for f in "$WORK"/html/*.html; do
  k=$(basename "$f" .html)
  { printf '%s' '{%- raw -%}'; sed "s/UFPAYMARK/{%- endraw -%}{%- render 'ufx-payicons' -%}{%- raw -%}/g" "$f"; printf '%s' '{%- endraw -%}'; } > "$ROOT/shopify-site/snippets/ufx-$k.liquid"
done
echo "theme files written"
