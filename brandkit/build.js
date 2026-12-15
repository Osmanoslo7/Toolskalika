// Builds the print-shop starter kit from config.json:
//   out/flyer_status.png   1080x1920 price list for WhatsApp Status / Instagram story
//   out/flyer_post.png     1080x1350 price list for Instagram / Facebook feed
//   out/price_list_a4.pdf  printable A4 price list (white background, saves ink)
//   out/order_form_a4.pdf  printable A4 order form (two slips per page)
// Usage: node brandkit/build.js [path/to/config.json]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const here = __dirname;
const cfg = JSON.parse(fs.readFileSync(process.argv[2] || path.join(here, 'config.json'), 'utf8'));
const out = path.join(here, 'out');
fs.mkdirSync(out, { recursive: true });

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const price = (p) => (String(p).trim() ? `${esc(cfg.currency)}${esc(p)}` : 'Ask us');
const C = cfg.colors;
const brand = cfg.brand_name.trim();
const contact = [
  cfg.whatsapp && `WhatsApp ${esc(cfg.whatsapp)}`,
  cfg.instagram && `IG ${esc(cfg.instagram)}`,
  cfg.location && esc(cfg.location),
].filter(Boolean);
const cta = cfg.whatsapp ? `Order on WhatsApp · ${esc(cfg.whatsapp)}` : 'Send us a message to order';

const sections = (cls) => cfg.sections.map((s, i) => `
  <section class="${cls}" style="--acc:${[C.green, C.purple, C.red][i % 3]}">
    <h2>${esc(s.title)}</h2>
    ${s.items.map((it) => `
      <div class="row"><div class="nm">${esc(it.name)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</div>
      <div class="dots"></div><div class="pr">${price(it.price)}</div></div>`).join('')}
  </section>`).join('');

const tee = `<svg class="tee" viewBox="0 0 400 420"><path d="M130,20 Q200,48 270,20 L380,70 L345,160 L305,140 L305,400 L95,400 L95,140 L55,160 L20,70 Z" fill="#141416" stroke="${C.green}" stroke-width="3"/>
  <image href="samples/samurai_back_print.svg" x="122" y="80" width="156" height="184"/></svg>`;

// ---------- dark social flyers ----------
const social = (w, h, compact) => `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${w}px;height:${h}px;background:${C.ink};color:#fff;font-family:Inter,sans-serif;overflow:hidden;position:relative}
.glow{position:absolute;border-radius:50%;filter:blur(110px);opacity:.5}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:48px 48px}
.wrap{position:relative;padding:${compact ? 64 : 80}px 72px}
.brand{font:700 ${compact ? 24 : 28}px 'JetBrains Mono';letter-spacing:8px;color:${C.green};text-transform:uppercase}
h1{font-weight:900;font-size:${compact ? 104 : 132}px;line-height:.9;letter-spacing:-3px;margin:${compact ? 18 : 28}px 0 ${compact ? 14 : 22}px;text-transform:uppercase}
h1 span{display:block}h1 .g{color:${C.green}}h1 .p{color:${C.purple}}h1 .r{color:${C.red}}
.tag{font-size:${compact ? 28 : 32}px;color:#cfcfd4;font-weight:600}
.tee{position:absolute;right:${compact ? 40 : 48}px;top:${compact ? 70 : 110}px;width:${compact ? 300 : 330}px;transform:rotate(8deg);filter:drop-shadow(0 20px 40px rgba(0,0,0,.6))}
.list{margin-top:${compact ? 34 : 52}px;display:flex;flex-direction:column;gap:${compact ? 18 : 24}px}
.sec h2{font:800 ${compact ? 22 : 26}px 'JetBrains Mono';letter-spacing:6px;text-transform:uppercase;color:var(--acc);border-left:6px solid var(--acc);padding-left:14px;margin-bottom:${compact ? 6 : 12}px}
.row{display:flex;align-items:baseline;gap:12px;padding:${compact ? 5 : 7}px 0}
.nm{font-size:${compact ? 25 : 31}px;font-weight:700}.nm small{display:${compact ? 'none' : 'block'};font-size:21px;font-weight:500;color:#9a9aa3;margin-top:3px}
.dots{flex:1;border-bottom:2px dotted rgba(255,255,255,.22);transform:translateY(-7px)}
.pr{font-size:${compact ? 25 : 31}px;font-weight:900;color:#fff;white-space:nowrap}
.cta{position:absolute;left:72px;right:72px;bottom:${compact ? 56 : 80}px;background:${C.green};color:#000;border-radius:18px;padding:${compact ? 22 : 30}px 34px;font-weight:900;font-size:${compact ? 32 : 38}px;display:flex;justify-content:space-between;align-items:center}
.cta small{display:block;font-size:${compact ? 18 : 22}px;font-weight:700;letter-spacing:2px;margin-top:6px;opacity:.75}
.kanji{position:absolute;right:58px;bottom:${compact ? 170 : 240}px;font:${compact ? 36 : 44}px IPAGothic;color:${C.red};writing-mode:vertical-rl;letter-spacing:10px;opacity:.9}
</style></head><body>
<div class="glow" style="width:520px;height:520px;background:${C.green};left:-220px;top:-160px"></div>
<div class="glow" style="width:520px;height:520px;background:${C.purple};right:-260px;top:${h * 0.35}px;opacity:.35"></div>
<div class="glow" style="width:560px;height:560px;background:${C.red};left:-240px;bottom:-280px;opacity:.35"></div>
<div class="grid"></div>
${tee}
<div class="wrap">
  <div class="brand">${brand ? esc(brand) : 'Print · Press · Design'}</div>
  <h1><span class="g">Print it.</span><span class="p">Press it.</span><span class="r">Wear it.</span></h1>
  <div class="tag">${esc(cfg.tagline)}</div>
  <div class="list">${sections('sec')}</div>
</div>
<div class="cta"><div>${cta}${contact.length && cfg.whatsapp ? '' : contact.length ? `<small>${contact.join(' · ')}</small>` : ''}${cfg.whatsapp && contact.length > 1 ? `<small>${contact.slice(1).join(' · ')}</small>` : ''}</div><div>→</div></div>
</body></html>`;

// ---------- printable A4 price list (white, ink-friendly) ----------
const a4 = `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}
body{width:210mm;height:297mm;font-family:Inter,sans-serif;color:#111;padding:16mm 16mm 14mm;position:relative}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3mm solid #111;padding-bottom:5mm}
.brand{font:700 10pt 'JetBrains Mono';letter-spacing:3pt;text-transform:uppercase;color:#555}
h1{font-weight:900;font-size:40pt;line-height:.92;letter-spacing:-1pt;text-transform:uppercase;margin-top:3mm}
h1 b{color:${C.red}}
.tag{font-size:12pt;font-weight:600;color:#444;margin-top:3mm}
.stripe{display:flex;gap:2mm}.stripe i{display:block;width:9mm;height:22mm}
.p2{margin-top:9mm;display:flex;flex-direction:column;gap:8mm}
.p2 h2{font:800 11pt 'JetBrains Mono';letter-spacing:3pt;text-transform:uppercase;border-left:2.2mm solid var(--acc);padding-left:3mm;margin-bottom:2mm}
.row{display:flex;align-items:baseline;gap:3mm;padding:2.2mm 0;border-bottom:.3mm solid #e3e3e3}
.nm{font-size:13pt;font-weight:700}.nm small{font-size:9.5pt;font-weight:500;color:#666;margin-left:2mm}
.dots{flex:1}.pr{font-size:13pt;font-weight:900;white-space:nowrap}
.how{margin-top:9mm;border:.6mm solid #111;border-radius:2mm;padding:5mm 6mm;display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}
.how h3{grid-column:1/-1;font:800 10pt 'JetBrains Mono';letter-spacing:3pt;text-transform:uppercase}
.how div{font-size:10pt;font-weight:600;line-height:1.35}.how b{display:block;font-size:20pt;font-weight:900;color:var(--c)}
.foot{position:absolute;left:16mm;right:16mm;bottom:14mm;border-top:.6mm solid #111;padding-top:4mm;display:flex;justify-content:space-between;font-size:11pt;font-weight:700}
</style></head><body>
<div class="top"><div><div class="brand">${brand ? esc(brand) : 'Print · Press · Design'}</div>
<h1>Print it. Press it. <b>Wear it.</b></h1><div class="tag">${esc(cfg.tagline)}</div></div>
<div class="stripe"><i style="background:${C.green}"></i><i style="background:${C.purple}"></i><i style="background:${C.red}"></i></div></div>
<div class="p2">${sections('s')}</div>
<div class="how"><h3>How to order</h3><div style="--c:${C.green}"><b>1</b>Send your design, photo or idea</div><div style="--c:${C.purple}"><b>2</b>Approve the preview we send you</div><div style="--c:${C.red}"><b>3</b>Pay the deposit to start</div><div style="--c:#111"><b>4</b>Pick up or get it delivered</div></div>
<div class="foot"><div>${cta}</div><div>${contact.filter((c) => !c.startsWith('WhatsApp')).join(' · ')}</div></div>
</body></html>`;

// ---------- printable A4 order form (two slips) ----------
const slip = (title) => `<div class="slip"><div class="hd"><div><div class="brand">${brand ? esc(brand) : 'Print · Press · Design'}</div><h1>Order form</h1></div><div class="cp">${title}</div></div>
<div class="g2"><div class="f"><label>Order no.</label><span></span></div><div class="f"><label>Date</label><span></span></div></div>
<div class="g2"><div class="f"><label>Customer name</label><span></span></div><div class="f"><label>Phone / WhatsApp</label><span></span></div></div>
<div class="opts"><label>Job</label>${['T-shirt (light)', 'T-shirt (dark)', 'Stickers', 'Printing', 'Photocopy', 'Scan', 'Photo print', 'Design'].map((o) => `<em>☐ ${o}</em>`).join('')}</div>
<div class="opts"><label>Sizes / qty</label>${['S', 'M', 'L', 'XL', 'XXL', 'Kids'].map((o) => `<em>${o} ____</em>`).join('')}</div>
<div class="g3"><div class="f"><label>Shirt colour</label><span></span></div><div class="f"><label>Placement</label><span class="hint">front · back · sleeve</span></div><div class="f"><label>Design</label><span class="hint">customer's · ours</span></div></div>
<div class="f tall"><label>Details / text to print</label><span></span></div>
<div class="g4"><div class="f"><label>Total</label><span></span></div><div class="f"><label>Deposit paid</label><span></span></div><div class="f"><label>Balance</label><span></span></div><div class="f"><label>Ready on</label><span></span></div></div>
<div class="note">Designs are checked with the customer before printing. Work starts after deposit.</div></div>`;
const form = `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}
body{width:210mm;height:297mm;font-family:Inter,sans-serif;color:#111}
.slip{height:148.5mm;padding:9mm 12mm 7mm;position:relative}
.slip+.slip{border-top:.4mm dashed #999}
.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.2mm solid #111;padding-bottom:2mm;margin-bottom:3mm}
.brand{font:700 8pt 'JetBrains Mono';letter-spacing:2.5pt;text-transform:uppercase;color:#666}
h1{font-weight:900;font-size:20pt;text-transform:uppercase;letter-spacing:-.4pt}
.cp{font:800 9pt 'JetBrains Mono';letter-spacing:2pt;text-transform:uppercase;background:#111;color:#fff;padding:1.5mm 3mm;border-radius:1mm}
.g2,.g3,.g4{display:grid;gap:4mm;margin-bottom:2.6mm}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}.g4{grid-template-columns:repeat(4,1fr)}
.f label,.opts label{display:block;font-size:7.5pt;font-weight:800;letter-spacing:1pt;text-transform:uppercase;color:#555}
.f span{display:block;height:7mm;border-bottom:.35mm solid #111;font-size:7.5pt;color:#aaa;padding-top:3mm}
.f.tall span{height:17mm}.f.tall{margin-bottom:2.6mm}
.opts{margin-bottom:2.6mm}.opts em{font-style:normal;font-size:9.2pt;font-weight:600;margin-right:3.4mm;line-height:1.9}
.note{position:absolute;left:12mm;right:12mm;bottom:6mm;font-size:7.5pt;color:#666}
</style></head><body>${slip('Shop copy')}${slip('Customer copy')}</body></html>`;

(async () => {
  const b = await chromium.launch();
  const shot = async (html, name, w, h) => {
    const f = path.join(here, `_${name}.html`); fs.writeFileSync(f, html);
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.goto('file://' + f); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, name) }); await p.close(); fs.unlinkSync(f);
  };
  const pdf = async (html, name) => {
    const f = path.join(here, `_${name}.html`); fs.writeFileSync(f, html);
    const p = await b.newPage(); await p.goto('file://' + f); await p.waitForTimeout(400);
    await p.pdf({ path: path.join(out, name), format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await p.close(); fs.unlinkSync(f);
  };
  await shot(social(1080, 1920, false), 'flyer_status.png', 1080, 1920);
  await shot(social(1080, 1350, true), 'flyer_post.png', 1080, 1350);
  await pdf(a4, 'price_list_a4.pdf');
  await pdf(form, 'order_form_a4.pdf');
  await b.close();
  console.log('built:', fs.readdirSync(out).join(', '));
})();
