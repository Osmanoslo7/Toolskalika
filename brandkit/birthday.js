// Ready-to-sell birthday shirt design with the customer's name, as a transparent PNG (about 20 x 24 cm at 300 dpi).
//   node brandkit/birthday.js --name "TOBI" [--age 21] [--date "12.12.2026"] [--style dark|light] [--out file.png]
// --style dark  = colours for black/dark shirts (white text)      (default)
// --style light = colours for white/light shirts (black text)
// Then: node brandkit/prep_transfer.js <png> --paper light|dark
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const name = (opt('--name') || '').trim();
if (!name) { console.error('usage: node birthday.js --name NAME [--age N] [--date TEXT] [--style dark|light]'); process.exit(2); }
const age = opt('--age', ''), date = opt('--date', ''), style = opt('--style', 'dark');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const C = cfg.colors, fg = style === 'light' ? '#0b0b0d' : '#ffffff';
const out = opt('--out', path.join(__dirname, 'out', `birthday_${name.replace(/[^\w-]+/g, '_')}_${style}.png`));
fs.mkdirSync(path.dirname(out), { recursive: true });
const fit = Math.min(300, Math.floor(1480 / Math.max(3, name.length * 0.66))); // shrink long names

const sparks = Array.from({ length: 26 }, (_, k) => {
  const a = (k / 26) * Math.PI * 2, r = 470 + (k % 3) * 50, col = [C.green, C.purple, C.red][k % 3];
  const x = 800 + Math.cos(a) * r * 1.25, y = 760 + Math.sin(a) * r * .95, s = 14 + (k % 4) * 6;
  return `<path d="M${x},${y - s}L${x + s * .3},${y - s * .3}L${x + s},${y}L${x + s * .3},${y + s * .3}L${x},${y + s}L${x - s * .3},${y + s * .3}L${x - s},${y}L${x - s * .3},${y - s * .3}Z" fill="${col}"/>`;
}).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0}body{width:1600px;height:1900px;background:transparent;font-family:Inter,sans-serif;position:relative;color:${fg}}
svg{position:absolute;inset:0}
.c{position:absolute;left:0;right:0;text-align:center}
.hb{top:300px;font-weight:900;font-size:150px;letter-spacing:6px;line-height:.95;text-transform:uppercase}
.hb span{display:block;color:${C.red}}
.nm{top:720px;font-weight:900;font-size:${fit}px;letter-spacing:-2px;text-transform:uppercase;
  color:${C.green};text-shadow:12px 12px 0 ${C.purple}}
.age{top:${720 + fit + 70}px}
.age b{display:inline-block;border:16px solid ${fg};border-radius:50%;width:300px;height:300px;line-height:268px;font-weight:900;font-size:170px}
.dt{top:1560px;font:700 54px 'JetBrains Mono';letter-spacing:16px}
</style></head><body>
<svg viewBox="0 0 1600 1900">${sparks}</svg>
<div class="c hb">Happy<span>Birthday</span></div>
<div class="c nm">${esc(name)}</div>
${age ? `<div class="c age"><b>${esc(age)}</b></div>` : ''}
${date ? `<div class="c dt">${esc(date)}</div>` : ''}
</body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1900 }, deviceScaleFactor: 1.5 });
  await p.setContent(html); await p.waitForTimeout(300);
  await p.screenshot({ path: out, omitBackground: true });
  await b.close();
  console.log(out);
})();
