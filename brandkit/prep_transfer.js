// Lays out a design on an A4 page, ready to print on heat-transfer paper (Epson L3250 or any A4 inkjet).
//
//   node brandkit/prep_transfer.js <design.png|jpg|svg> --paper light|dark [--width CM] [--copies N] [--out file.pdf]
//
//   --paper light  white/light fabric transfer paper: the design is MIRRORED (it flips when pressed face-down)
//   --paper dark   dark fabric transfer paper: NOT mirrored (it is peeled and pressed face-up)
//   --width CM     printed width of the design in cm (default: as big as fits the page)
//   --copies N     place N copies on one sheet when they fit (e.g. small chest logos, stickers)
//   --bg COLOR     fill the design's see-through areas (dark paper is white, so they would print white).
//                  Default on dark paper: black. Match the shirt, e.g. --bg navy. Use --bg none to skip.
//
// Cut marks are added around each design so you can cut it out before pressing.
// Print at 100% / "Actual size" (not "Fit to page"), paper type and quality as the transfer paper's pack says.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { chromium } = require('playwright');
const tmp = path.join(os.tmpdir(), `prep_transfer_${process.pid}.html`);
const load = async (p, html) => { fs.writeFileSync(tmp, html); await p.goto('file://' + tmp, { waitUntil: 'load' }); };

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const paper = opt('--paper');
if (!input || !['light', 'dark'].includes(paper)) {
  console.error('usage: node prep_transfer.js <design> --paper light|dark [--width CM] [--copies N] [--out file.pdf]');
  process.exit(2);
}
const copies = Math.max(1, parseInt(opt('--copies', '1'), 10));
const out = opt('--out', path.join(path.dirname(input), `${path.parse(input).name}_A4_${paper}.pdf`));
const mirror = paper === 'light';
const bgArg = opt('--bg', paper === 'dark' ? '#000000' : 'none');
const bg = bgArg === 'none' ? '' : bgArg.replace(/[^#\w(),. %-]/g, '');

// Printable area on A4 with a 6 mm margin on every side (the L3250 cannot print borderless on A4).
const PW = 210 - 12, PH = 297 - 12, GAP = 6;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const src = 'file://' + path.resolve(input);
  await load(p, `<img id="i" src="${src}">`);
  const { w, h } = await p.evaluate(() => { const i = document.getElementById('i'); return { w: i.naturalWidth, h: i.naturalHeight }; });
  if (!w || !h) { console.error('could not read image size'); process.exit(1); }
  const ar = h / w;
  // size in mm: requested width, else the largest that fits the printable area
  let dw = opt('--width') ? parseFloat(opt('--width')) * 10 : Math.min(PW, PH / ar);
  if (dw > PW || dw * ar > PH) { dw = Math.min(PW, PH / ar); console.warn(`design shrunk to fit A4: ${(dw / 10).toFixed(1)} cm wide`); }
  const dh = dw * ar;
  const cols = Math.max(1, Math.floor((PW + GAP) / (dw + GAP)));
  const rows = Math.max(1, Math.floor((PH + GAP) / (dh + GAP)));
  const n = Math.min(copies, cols * rows);
  if (n < copies) console.warn(`only ${n} copies fit on one A4 sheet at this size`);
  const cells = Array.from({ length: n }, (_, k) => {
    const c = k % cols, r = Math.floor(k / cols);
    const x = 6 + c * (dw + GAP), y = 6 + r * (dh + GAP);
    const m = 3; // cut-mark length mm
    const marks = [[x, y], [x + dw, y], [x, y + dh], [x + dw, y + dh]].map(([cx, cy], j) => {
      const sx = j % 2 ? 1 : -1, sy = j < 2 ? -1 : 1;
      return `<i style="left:${cx + sx * 1}mm;top:${cy - .1}mm;width:${m}mm;height:.2mm;${sx < 0 ? `margin-left:-${m}mm` : ''}"></i>
              <i style="left:${cx - .1}mm;top:${cy + sy * 1}mm;width:.2mm;height:${m}mm;${sy < 0 ? `margin-top:-${m}mm` : ''}"></i>`;
    }).join('');
    const fill = bg ? `<b style="left:${x}mm;top:${y}mm;width:${dw}mm;height:${dh}mm;background:${bg}"></b>` : '';
    return `${fill}<img src="${src}" style="left:${x}mm;top:${y}mm;width:${dw}mm;height:${dh}mm">${marks}`;
  }).join('');
  await load(p, `<!doctype html><html><head><style>
    @page{size:A4;margin:0}*{margin:0}
    body{width:210mm;height:297mm;position:relative}
    img{position:absolute;${mirror ? 'transform:scaleX(-1);' : ''}}
    i{position:absolute;background:#9a9a9a}b{position:absolute}
  </style></head><body>${cells}</body></html>`);
  await p.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close(); fs.unlinkSync(tmp);
  console.log(`${out}\n  paper: ${paper} (${mirror ? 'MIRRORED' : 'not mirrored'})  design: ${(dw / 10).toFixed(1)} x ${(dh / 10).toFixed(1)} cm  copies: ${n}  background: ${bg || 'none'}`);
  console.log('  print at 100% / Actual size — never "Fit to page"');
})();
