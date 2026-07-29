#!/usr/bin/env node
/*
 * Studio one-page template builder.
 * No dependencies — plain Node (>= 18).
 *
 * Usage:
 *   node build.js configs/<client>.json
 *
 * Output:
 *   dist/<slug>/  — ready-to-upload static site (index.html, style.css, assets/)
 */

const fs = require('fs');
const path = require('path');

/* ---------- Themes ----------
 * Each theme = 9 colors + a font pairing.
 * Any value can be overridden per client via "themeOverrides" in the config.
 */
const THEMES = {
  // Warm ivory + caramel. The original hair-studio look.
  ivory: {
    bg: '#FBF8F3', bgSoft: '#F3EDE3', grey: '#8B8178', ink: '#26211D',
    accent: '#9C6B4F', accentDeep: '#7E5540', accentSoft: '#C79B7E',
    dark: '#231E1A', cream: '#F4EEE5',
    serif: '"Cormorant Garamond", Georgia, serif',
    sans: '"Inter", -apple-system, "Segoe UI", sans-serif',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500&display=swap',
  },
  // Soft rose/mauve. Beauty, lashes, makeup, bridal.
  blush: {
    bg: '#FBF7F6', bgSoft: '#F6EBE8', grey: '#94807E', ink: '#2A2225',
    accent: '#A96B77', accentDeep: '#8A5361', accentSoft: '#D0A3AB',
    dark: '#241B1E', cream: '#F6EDEC',
    serif: '"Playfair Display", Georgia, serif',
    sans: '"Jost", -apple-system, "Segoe UI", sans-serif',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500&display=swap',
  },
  // Calm green/olive. Spa, wellness, skincare, barber-organic.
  sage: {
    bg: '#F8F8F4', bgSoft: '#ECEEE3', grey: '#85897B', ink: '#23261F',
    accent: '#74815F', accentDeep: '#5A664A', accentSoft: '#ABB894',
    dark: '#1E211B', cream: '#EFF1E9',
    serif: '"Fraunces", Georgia, serif',
    sans: '"Inter", -apple-system, "Segoe UI", sans-serif',
    fontsHref: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500&display=swap',
  },
  // Near-monochrome + bronze. High-end barbershop, minimal chic.
  noir: {
    bg: '#F6F5F3', bgSoft: '#ECEAE6', grey: '#8B8680', ink: '#1C1A18',
    accent: '#937E66', accentDeep: '#6F5D49', accentSoft: '#C1B09C',
    dark: '#191612', cream: '#F0EEE9',
    serif: '"EB Garamond", Georgia, serif',
    sans: '"Manrope", -apple-system, "Segoe UI", sans-serif',
    fontsHref: 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@300;400;500&display=swap',
  },
};

/* ---------- UI labels (Serbian defaults, override via "labels") ---------- */
const DEFAULT_LABELS = {
  navAria: 'Glavna navigacija',
  navAbout: 'O studiju',
  navServices: 'Usluge',
  navGallery: 'Galerija',
  navContact: 'Kontakt',
  servicesTitle: 'Šta radimo',
  galleryTitle: 'Iz studija',
  contactTitle: 'Zakažite svoj termin',
  quoteAria: 'Moto studija',
  phone: 'Telefon',
  address: 'Adresa',
  since: 'od',
  bookButton: 'Zakažite termin',
  viewServices: 'Pogledajte usluge',
  callButton: 'Pozovite i zakažite',
  menuOpen: 'Otvori meni',
  menuClose: 'Zatvori meni',
};

/* ---------- Tiny template engine ---------- */

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const replaceTokens = (str, map) =>
  str.replace(/\{\{(\w+)\}\}/g, (m, key) => (key in map ? map[key] : m));

function repeatBlock(html, name, items) {
  const re = new RegExp(`([ \\t]*)<!--\\s*BEGIN:${name}\\s*-->\\n([\\s\\S]*?)[ \\t]*<!--\\s*END:${name}\\s*-->`);
  const m = html.match(re);
  if (!m) throw new Error(`Block "${name}" not found in template`);
  const rendered = items.map((item) => replaceTokens(m[2], item).replace(/\s+$/, '')).join('\n');
  return html.replace(re, rendered);
}

function conditionalBlock(html, name, keep) {
  const re = new RegExp(`[ \\t]*<!--\\s*IF:${name}\\s*-->\\n([\\s\\S]*?)[ \\t]*<!--\\s*ENDIF:${name}\\s*-->\\n?`, 'g');
  return html.replace(re, keep ? '$1' : '');
}

/* ---------- Build ---------- */

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const configArg = process.argv[2];
if (!configArg) fail('Usage: node build.js configs/<client>.json');

const configPath = path.resolve(process.cwd(), configArg);
if (!fs.existsSync(configPath)) fail(`Config not found: ${configPath}`);
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const configDir = path.dirname(configPath);

for (const field of ['slug', 'name', 'city', 'foundedYear', 'phoneDisplay', 'phoneIntl', 'address', 'heroImage', 'logo', 'assetsDir', 'services', 'gallery']) {
  if (!(field in config)) fail(`Config is missing required field "${field}"`);
}
if (!Array.isArray(config.services) || config.services.length === 0) fail('Config needs at least one entry in "services"');
if (!Array.isArray(config.gallery) || config.gallery.length === 0) fail('Config needs at least one entry in "gallery"');

const themeName = config.theme || 'ivory';
if (!THEMES[themeName]) fail(`Unknown theme "${themeName}". Available: ${Object.keys(THEMES).join(', ')}`);
const theme = { ...THEMES[themeName], ...(config.themeOverrides || {}) };
const labels = { ...DEFAULT_LABELS, ...(config.labels || {}) };

const templateDir = path.join(__dirname, 'site');
const outDir = path.join(__dirname, 'dist', config.slug);

let html = fs.readFileSync(path.join(templateDir, 'index.template.html'), 'utf8');
let css = fs.readFileSync(path.join(templateDir, 'style.css'), 'utf8');

/* Repeating blocks */
const services = config.services.map((s, i) => ({
  index: String(i + 1).padStart(2, '0'),
  title: esc(s.title),
  description: esc(s.description),
  image: esc(s.image),
  alt: esc(s.alt || `${s.title} — ${config.name}`),
}));
html = repeatBlock(html, 'service', services);
html = repeatBlock(html, 'heroMeta', services.map(({ title }) => ({ title })));
html = repeatBlock(html, 'galleryItem', config.gallery.map((g) => ({
  image: esc(g.image),
  alt: esc(g.alt || `Rad — ${config.name}`),
})));

/* Optional pieces */
html = conditionalBlock(html, 'instagram', Boolean(config.instagram));

/* Global tokens */
const metaTitle = config.metaTitle || `${config.name} — ${config.subtitle || ''}${config.subtitle ? ', ' : ''}${config.city}`;
const tokens = {
  lang: esc(config.lang || 'sr-Latn'),
  ogLocale: esc(config.ogLocale || 'sr_Latn_RS'),
  metaTitle: esc(metaTitle),
  metaDescription: esc(config.metaDescription || `${config.name} — ${config.city}.`),
  ogDescription: esc(config.ogDescription || config.metaDescription || `${config.name} — ${config.city}.`),
  name: esc(config.name),
  subtitle: esc(config.subtitle || ''),
  city: esc(config.city),
  foundedYear: esc(config.foundedYear),
  currentYear: esc(new Date().getFullYear()),
  tagline: esc(config.tagline || ''),
  heroTitleHtml: String(config.heroTitle || config.name).split('|').map(esc).join('<br>'),
  heroImage: esc(config.heroImage),
  heroAlt: esc(config.heroAlt || config.name),
  logoFile: esc(path.basename(config.logo)),
  phoneDisplay: esc(config.phoneDisplay),
  phoneIntl: esc(config.phoneIntl),
  address: esc(config.address),
  mapsHref: esc(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.mapsQuery || config.address)}`),
  instagram: esc(config.instagram || ''),
  aboutTitle: esc(config.about?.title || ''),
  aboutText: esc(config.about?.text || ''),
  quote: esc(config.quote || config.tagline || ''),
  contactNote: esc(config.contactNote || ''),
  fontsHref: esc(theme.fontsHref),
};
for (const [key, value] of Object.entries(labels)) {
  tokens[`label${key[0].toUpperCase()}${key.slice(1)}`] = esc(value);
}
html = replaceTokens(html, tokens);

const leftover = html.match(/\{\{\w+\}\}/g);
if (leftover) fail(`Unresolved template tokens: ${[...new Set(leftover)].join(', ')}`);

/* Theme block in CSS */
const themeBlock = `/* THEME:START */
:root {
  --bg: ${theme.bg};
  --bg-soft: ${theme.bgSoft};
  --grey: ${theme.grey};
  --ink: ${theme.ink};
  --accent: ${theme.accent};
  --accent-deep: ${theme.accentDeep};
  --accent-soft: ${theme.accentSoft};
  --dark: ${theme.dark};
  --cream: ${theme.cream};
  --serif: ${theme.serif};
  --sans: ${theme.sans};
}
/* THEME:END */`;
css = css.replace(/\/\* THEME:START \*\/[\s\S]*?\/\* THEME:END \*\//, themeBlock);

/* Write output */
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
fs.writeFileSync(path.join(outDir, 'style.css'), css);

const assetsSrc = path.resolve(configDir, config.assetsDir);
if (!fs.existsSync(assetsSrc)) fail(`Assets directory not found: ${assetsSrc}`);
fs.cpSync(assetsSrc, path.join(outDir, 'assets'), { recursive: true });

const logoSrc = path.resolve(configDir, config.logo);
if (!fs.existsSync(logoSrc)) fail(`Logo not found: ${logoSrc}`);
fs.copyFileSync(logoSrc, path.join(outDir, 'assets', path.basename(config.logo)));

/* Warn about images referenced in the config but missing from assets */
const referenced = [config.heroImage, ...config.services.map((s) => s.image), ...config.gallery.map((g) => g.image)];
for (const img of referenced) {
  if (!fs.existsSync(path.join(outDir, 'assets', img))) {
    console.warn(`⚠ Referenced image missing from assets: ${img}`);
  }
}

console.log(`✓ Built "${config.name}" (theme: ${themeName})`);
console.log(`  → ${path.relative(process.cwd(), outDir)}/`);
console.log('  Open index.html in a browser to preview, or upload the folder to any static hosting.');
