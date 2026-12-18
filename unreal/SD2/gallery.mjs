import { build } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { folder as root, names, roster, edition } from './edition.mjs';
import config from '../Tools/vite.config.mjs';

const built = await build({
  configFile: false,
  resolve: config.resolve,
  build: { lib: { entry: resolve('unreal/SD2/viewer.js'), formats: ['iife'], name: 'studio' }, write: false, minify: true },
});
const js = built[0].output[0].code;
const start = `<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Endless War · ${edition}</title>
<style>
*{box-sizing:border-box}
body{margin:0;display:flex;flex-direction:column;height:100dvh;font:16px system-ui,sans-serif;color:#f6e3bf;background:#182237}
button,a{font:inherit;cursor:pointer;border:1px solid #a98b58;background:#1c2940;color:inherit;border-radius:10px;padding:8px 18px;text-decoration:none}
[aria-pressed=true],a[aria-current=true]{background:#f9dc9c;color:#2e1f12}
button:hover,a:hover{border-color:#fff1be}
:focus-visible{outline:3px solid #e87a50}
main{position:relative;flex:1;min-height:0;overflow:hidden;background:radial-gradient(circle,#fff9e9,#dacdbc)}
canvas,iframe{display:block;width:100%;height:100%;border:0}
output{position:absolute;inset:48% 0 auto;text-align:center;color:#4b2b12}
footer,nav{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:14px}
header{padding:20px 18px 0;display:flex;justify-content:space-between;align-items:center;gap:20px}
strong{letter-spacing:3px;font: bold 20px Georgia,serif;color:#ffd890}
small{color:#e4daca}
a{display:flex;align-items:center;justify-content:center;gap:10px}
img{height:55px;width:48px;object-fit:cover}
@media(max-width:1100px){a,button{padding:7px 11px}img{display:none}}
@media(max-width:700px){header{padding:10px 12px 0;gap:2px;flex-direction:column}strong{font-size:14px;letter-spacing:1px;white-space:nowrap}small{font-size:11px}nav{display:grid;grid-template-columns:repeat(4,1fr)}nav,footer{gap:5px;padding:8px}a,button{font-size:14px;padding:6px 7px}}
@media(max-height:480px){header{display:none}nav,footer{gap:5px;padding:5px}a,button{font-size:13px;padding:5px 7px}img{display:none}}</style><body>`;
for (const [i, id] of roster.entries()) {
  const data = ['', '-gold'].map((suffix, n) => {
    const bytes = readFileSync(resolve(root, id, 'char-' + id + suffix + '.glb'));
    return '<script type="application/octet-stream" id="asset' + n + '">' + gzipSync(bytes).toString('base64') + '</script>';
  });
  writeFileSync(
    resolve(root, id, 'preview.html'),
    start +
      `<main aria-label="${names[i]}"><output>กำลังโหลด ${names[i]}…</output></main>
  <footer><button data-clip>ยืน</button><button data-clip>วิ่ง</button><button data-clip>โจมตี</button>
  <button id="pause">พัก</button><button id="gold" disabled>ผมทอง</button><button id="reset">ตั้งมุมใหม่</button></footer>
  ${data.join('')}<script>${js.replaceAll('</script>', '<\\/script>')}</script></body></html>`,
  );
}
const links = roster.map(
  (id, i) =>
    `<a href="${id}/preview.html" target="detail" aria-current="${id === 'zhuge-liang'}"><img alt="" src="${id}/front.png">${names[i]}</a>`,
);
writeFileSync(
  resolve(root, 'index.html'),
  start +
    `<header><strong>ENDLESS WAR &nbsp; / &nbsp; ${edition}</strong><small>ลากเพื่อหมุน · เลื่อนหรือจีบเพื่อซูม</small></header><nav>${links.join('')}</nav>
<main><iframe name="detail" title="ตัวละคร 3 มิติ" src="zhuge-liang/preview.html"></iframe></main>
<script>const heroes=[...document.links]; for(const el of heroes)el.onclick=()=>heroes.forEach(a=>a.setAttribute("aria-current",String(el===a)))</script></body></html>`,
);
