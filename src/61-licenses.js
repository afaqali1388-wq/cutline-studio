/* ============ LICENCES & CREDITS PAGE ============ */
const LIC_ROWS = [
  ['Templates, motion designs, backgrounds', 'Made in code by Cutline Studio', 'Original', 'Free to use in your videos, including commercial and monetised ones.'],
  ['Music visualizer designs', 'Made in code by Cutline Studio', 'Original', 'Free to use.'],
  ['Logo layouts and generated logos', 'Made in code by Cutline Studio', 'Original', 'The logo you design is yours.'],
  ['3D mockup products', 'Modelled in code (three.js) by Cutline Studio', 'Original', 'Free to use.'],
  ['Background music beds and sound effects', 'Synthesised in your browser by Cutline Studio', 'Original', 'Free to use; no Content ID claims.'],
  ['Whiteboard hand', 'Drawn in code by Cutline Studio (or your own uploaded photo)', 'Original', 'Free to use.'],
  ['Logo icons', 'Tabler Icons by Paweł Kuna', 'MIT', 'Free for commercial use.'],
  ['3D emoji illustrations', 'Microsoft Fluent Emoji', 'MIT', 'Free for commercial use.'],
  ['Icon search results', 'Fluent Emoji, Noto Emoji (Google), Flat Color Icons via Iconify', 'MIT / Apache 2.0', 'Free for commercial use.'],
  ['3D characters and props', 'KayKit by Kay Lousberg; RobotExpressive by Quaternius', 'CC0 (public domain)', 'Free for any use.'],
  ['Fonts', 'Google Fonts (Syne, Inter, Montserrat, Poppins, Playfair, Anton and more)', 'SIL Open Font Licence', 'Free for commercial use.'],
  ['Studio voiceover', 'Kokoro-82M voice model', 'Apache 2.0', 'Free for commercial use.'],
  ['World map data', 'Natural Earth via world-atlas', 'Public domain', 'Free for any use.'],
  ['Stock photos', 'Unsplash', 'Unsplash Licence', 'Free to use; credit appreciated (Cutline adds it to the credits file).'],
  ['Stock photos and clips', 'Pixabay', 'Pixabay Content Licence', 'Free to use, including commercial.'],
  ['Stock video clips', 'Coverr', 'Coverr Licence', 'Free to use, including commercial.'],
  ['AI pictures (Cinematic style)', 'Generated on request from your text', 'No copyright claimed by the provider', 'Free to use; avoid prompts naming brands, artists or real people.'],
];
function licViewEl() { if ($('#v-licenses')) return; const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-licenses';
  sec.innerHTML = `<div class="mk lic"><header class="vz-head bk-head"><div><span class="tl-eyebrow">Licences &amp; credits</span><h1>Safe to publish, <em>safe to monetise</em>.</h1><p>Every asset in Cutline is either made by us in code or comes from a source with a licence that allows commercial use. Here is the full list.</p></div></header>
    <div class="lic-grid">${LIC_ROWS.map(([what, src, lic, use]) => `<div class="lic-row"><div><b>${esc(what)}</b><span>${esc(src)}</span></div><i class="${lic === 'Original' ? 'orig' : ''}">${esc(lic)}</i><p>${esc(use)}</p></div>`).join('')}</div>
    <p class="mut small" style="margin-top:16px">Your own uploads (photos, clips, music, logos) stay yours, and you are responsible for having the rights to them. When stock footage is used, the exported video comes with a credits .txt file listing each source.</p></div>`;
  const anchor = $('#v-create'); anchor.parentNode.insertBefore(sec, anchor); }
onReady(() => { licViewEl(); if (location.hash === '#licenses') route(); });
