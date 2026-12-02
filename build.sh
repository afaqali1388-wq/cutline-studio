#!/bin/bash
cd /home/claude/src
{ cat 00-head.html 01-body.html; echo "{"; for f in 01-core.js 02-icons.js 03-characters.js 04-styles2d.js 05-stock.js 06-three.js 07-text.js 08-assets.js 09-audio.js 10-engine.js 11-ai.js 12-generate.js 18-pro-stick.js 19-pro-board.js 20-pro-type.js 21-props.js 22-toon2d.js 23-toon3d.js 24a-emojidata.js 24-library.js 25-home.js 26-tools-pro.js 27-board2.js 28-motion2.js 29-world3d.js 30-ux.js 13-ui-main.js 14-editor.js 15-fixit.js 16-autoedit.js 17-views.js; do cat $f; echo; done; echo "}"; echo "</script></body></html>"; } > /home/claude/dist/index.html
python3 - <<'PY'
s=open('/home/claude/dist/index.html').read()
i=s.rfind('<script>\n{\n'); s=s[:i]+'<script>\n'+s[i+11:]
j=s.rfind('}\n</script>'); s=s[:j]+s[j+1:]
open('/home/claude/dist/test.html','w').write(s)
PY
wc -c /home/claude/dist/index.html
