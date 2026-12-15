# Print shop starter kit

Everything a one-printer T-shirt and print business needs to look professional from day one,
built from one settings file. Made for an **Epson L3250** (A4 inkjet) and a **heat press**.

## What's in `out/`

| File | Use |
|---|---|
| `flyer_status.png` | 1080×1920 price list: WhatsApp Status, Instagram/TikTok story |
| `flyer_post.png` | 1080×1350 price list: Instagram/Facebook feed |
| `price_list_a4.pdf` | Printable price list for the wall (white background, saves ink) |
| `order_form_a4.pdf` | Printable order form, shop copy and customer copy on one A4 |
| `birthday_sample_*.png` | Sample birthday shirt designs to show customers |
| `samurai_A4_dark.pdf` | The "No Turning Back" design, ready for dark transfer paper |
| `birthday_A4_light.pdf`, `chest_logos_A4_light.pdf` | Examples of print-ready transfer sheets |

## Update your details (one file)

Edit `config.json`:
- `brand_name`, `whatsapp`, `instagram`, `location`, `tagline`
- each service's `price` (just the number, e.g. `"200"`). An empty price shows **"Ask us"**.

Then rebuild everything:

```bash
node brandkit/build.js
```

## Daily tools

**Make a birthday shirt for a customer**

```bash
node brandkit/birthday.js --name "Tobi" --age 21 --date "12 . 12 . 2026"           # for black shirts
node brandkit/birthday.js --name "Adaeze" --age 30 --style light                   # for white shirts
```

**Prepare any design for transfer paper**

```bash
node brandkit/prep_transfer.js design.png --paper light               # white/light shirts: mirrored automatically
node brandkit/prep_transfer.js design.png --paper dark                # black shirts: not mirrored, black background
node brandkit/prep_transfer.js design.png --paper dark --bg navy      # navy shirt
node brandkit/prep_transfer.js logo.png --paper light --width 8 --copies 6   # several chest logos on one sheet
```

The tools need Node.js and Playwright (`npm install playwright`, then `npx playwright install chromium`).

## Printing on the L3250: checklist

1. **Print at 100% / "Actual size"**, never "Fit to page", or the design comes out the wrong size.
2. **Light paper:** the design must be **mirrored** (`--paper light` does it). Press it face-down on the shirt.
3. **Dark paper:** **not mirrored**. Peel the backing and press it face-up. Cut close to the design.
4. Paper type and quality: use what the **transfer paper pack** says (usually a "Premium Glossy"/photo setting, high quality).
5. Let the ink dry **5–10 minutes** before pressing.
6. Press time, temperature and pressure: follow the paper's instructions. Typical: **175–190 °C, 15–25 s, firm pressure**.
   Test on an old shirt first, and wash-test before promising durability.
7. Tell customers: wash inside out, cold water, no ironing directly on the print.

## Pricing formula

```
cost  = blank shirt + (pack price ÷ sheets) + ink per sheet + small extras
price = cost × 2 to 3      (never below cost + your time)
```

## Growing the business

- **Sublimation** (bright, long-lasting prints on polyester, mugs, mouse pads) needs a **second printer** with
  sublimation ink. Don't convert the only printer: once converted, it can't print documents normally.
- Next tools to add: a mug press, a cutting machine (Cricut/Silhouette) for stickers, then DTF printing.
- Use only designs you own or have permission to use. No other brands' logos or cartoon characters.
