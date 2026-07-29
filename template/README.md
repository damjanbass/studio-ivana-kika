# Studio One-Page Template

A reusable version of the Studio Ivana Kika one-page site. One JSON config per
client → one ready-to-upload static site. No frameworks, no dependencies —
you only need Node.js (v18+).

## Quick start

```bash
cd template
node build.js configs/demo-studio-luna.json
```

The finished site lands in `dist/demo-studio-luna/` — open `index.html` in a
browser to preview, or upload the whole folder to any static hosting
(Netlify, Vercel, GitHub Pages, cPanel…).

## New client in 4 steps

1. **Copy the starter config:** `cp configs/_starter.json configs/studio-xyz.json`
2. **Collect assets:** put the client's photos in a folder and point
   `assetsDir` at it; point `logo` at their logo file. Recommended sizes:
   - hero: ≥ 1600px wide (shown tall/portrait-cropped — faces and hair should
     sit in the center of the frame)
   - services: 4:3 landscape, ≥ 1200px wide
   - gallery: 4:5 portrait, ≥ 800px wide
   - logo: square, on white or transparent background (the header blends a
     white logo card into the page tint automatically)
3. **Fill in the config** — every `TODO` field. Delete the `instagram` field
   if the client has none; the row disappears from the contact section.
4. **Build:** `node build.js configs/studio-xyz.json`

## Themes

Set `"theme"` in the config. Each theme changes the whole palette **and** the
font pairing:

| Theme   | Mood                                | Fonts                        |
|---------|-------------------------------------|------------------------------|
| `ivory` | warm ivory + caramel (the original) | Cormorant Garamond + Inter   |
| `blush` | soft rose — beauty, lashes, bridal  | Playfair Display + Jost      |
| `sage`  | calm green — spa, wellness, organic | Fraunces + Inter             |
| `noir`  | monochrome + bronze — barber, chic  | EB Garamond + Manrope        |

Fine-tune any theme per client with `themeOverrides`, e.g. match their brand
color:

```json
"theme": "ivory",
"themeOverrides": { "accent": "#7A5C8A", "accentDeep": "#5E4569" }
```

Overridable keys: `bg`, `bgSoft`, `grey`, `ink`, `accent`, `accentDeep`,
`accentSoft`, `dark`, `cream`, `serif`, `sans`, `fontsHref`.

## Config reference

| Field | Required | Notes |
|-------|----------|-------|
| `slug` | ✓ | Output folder name (kebab-case) |
| `name` | ✓ | Studio name — header, footer, alt texts |
| `subtitle` | – | e.g. "Frizerski studio", "Salon lepote" — used in the hero label and page title |
| `city`, `foundedYear` | ✓ | Hero label + footer |
| `heroTitle` | – | Hero heading; `\|` = line break (defaults to `name`) |
| `tagline` | – | Italic line under the hero heading |
| `quote` | – | Big quote band text, include quotation marks (defaults to `tagline`) |
| `metaDescription`, `ogDescription`, `metaTitle` | – | SEO/social; sensible defaults are generated |
| `phoneDisplay`, `phoneIntl` | ✓ | Shown number and `tel:` number (international format) |
| `address`, `mapsQuery` | ✓ / – | `mapsQuery` defaults to `address` |
| `instagram` | – | Handle without `@`; delete the field to hide the row |
| `contactNote` | – | Small line under the call button |
| `logo`, `assetsDir` | ✓ | Paths relative to the config file |
| `heroImage`, `heroAlt` | ✓ / – | Filename inside `assetsDir` |
| `about.title`, `about.text` | – | About section |
| `services[]` | ✓ | `title`, `description`, `image`, optional `alt`; numbering (01, 02…) and the hero meta strip are generated |
| `gallery[]` | ✓ | `image`, optional `alt`; any count works (rows of 4 on desktop) |
| `lang`, `ogLocale`, `labels` | – | For non-Serbian clients: set `lang: "en"`, `ogLocale: "en_US"` and override any label (`labels.navAbout: "About"`, `labels.bookButton: "Book now"`, …). See `DEFAULT_LABELS` in `build.js` for all keys. |

## Pitching tip

The build is fast enough to generate a personalized demo **before** first
contact: drop a prospect's Instagram photos into a folder, fill a config with
their real name, services and phone number, build, and send a screenshot or
temporary link. "We already made this for you" converts far better than a
generic portfolio.

## Notes

- Section anchor IDs (`#o-studiju`, `#usluge`…) stay Serbian even in
  translated builds — they're internal and invisible to visitors.
- `dist/` is git-ignored; configs are the source of truth, rebuild any time.
- The root of this repository is the original Studio Ivana Kika site;
  `configs/studio-ivana-kika.json` reproduces it with this template.
