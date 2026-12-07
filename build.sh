#!/usr/bin/env bash
# Builds the single-file site into dist/index.html (no dependencies needed).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
JS=(01-core.js 02-icons.js 03-characters.js 04-styles2d.js 05-stock.js 06-three.js 07-text.js 08-assets.js 09-audio.js 10-engine.js 11-ai.js 12-generate.js 18-pro-stick.js 19-pro-board.js 20-pro-type.js 21-props.js 22-toon2d.js 23-toon3d.js 24a-emojidata.js 24-library.js 25-home.js 26-tools-pro.js 27-board2.js 28-motion2.js 29-world3d.js 30-ux.js 31-fluent.js 32-kits.js 33-toonstick.js 34-trace.js 40-split.js 41-topics.js 42-planclient.js 43-stock.js 44-voice.js 45-explain.js 46-export.js 48-cine.js 13-ui-main.js 14-editor.js 15-fixit.js 16-autoedit.js 17-views.js 47-wizard.js 49-tpl-engine.js 50-tpl-scenes.js 51-tpl-catalog.js 52-tpl-ui.js 53-visualizer.js 54-viz-ui.js 55-logo-icons.js 56-logo.js 57-logo-ui.js 58-mockup.js 59-mockup-ui.js 60-brand.js 61-licenses.js)
{
  cat src/00-head.html src/01-body.html
  echo "{"
  for f in "${JS[@]}"; do cat "src/$f"; echo; done
  echo "}"
  echo "</script></body></html>"
} > dist/index.html
cp _headers dist/_headers
echo "Built dist/index.html ($(wc -c < dist/index.html) bytes)"
