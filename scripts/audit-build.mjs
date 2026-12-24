/** Audits the built site in dist/. Errors block the deploy; privacy matches are warnings for a person to review. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const root = fileURLToPath(new URL('../', import.meta.url)), dist = join(root, 'dist');
const errors = [], warnings = [];
const err = (f, m) => errors.push(`${f}: ${m}`), warn = (f, m) => warnings.push(`${f}: ${m}`);
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => ['node_modules', '.git', '.astro'].includes(e.name) ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
if (!existsSync(dist)) { console.error('Run "npm run build" first.'); process.exit(1); }

// (a) Banned two-word phrases, stored as SHA-256 so this public file does not contain them.
// To add one: node -e "console.log(crypto.createHash('sha256').update('two words').digest('hex'))"
const BANNED = new Set(['52d65b45e8510ed03d95a7cdff9b3cac8f28f7ff58987e02cd4761ddc4a20b62', 'e9acff1bccde0d17e96bc51e76ed1b553985518a9a487233a91a0070f9d4b1e8']);
const hash = s => createHash('sha256').update(s).digest('hex');
const TEXT = new Set(['.html', '.js', '.mjs', '.json', '.md', '.css', '.svg', '.xml', '.txt', '.bib', '.astro', '.yml']);
for (const f of walk(root)) {
  if (!TEXT.has(extname(f)) || f.endsWith('package-lock.json')) continue;
  const words = readFileSync(f, 'utf8').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.some((w, i) => i && BANNED.has(hash(`${words[i - 1]} ${w}`)))) err(relative(root, f), 'contains a banned phrase');
}

// (b) Personal details in what visitors receive.
const { email: publicEmail } = JSON.parse(readFileSync(join(root, 'data/contact.json'), 'utf8'));
const PRIVATE = [
  ['email address', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ['phone number', /(?<![\d.])(?:\+84|0)(?:[ .-]?\d){9}(?!\d)/g],
  ['12-digit ID number', /(?<!\d)\d{12}(?!\d)/g],
  ['street address', /(?<!\p{L}|nông )(?:số nhà|thôn|ngõ|ngách|xã|phường|huyện|CCCD|CMND)\s+[\p{Lu}\d]/gu]
];

// (c) Accessibility, OpenGraph and JSON-LD.
const base = (process.env.BASE || '').replace(/\/$/, '');
const pages = walk(dist).filter(f => f.endsWith('.html'));
for (const f of pages) {
  const at = relative(dist, f), raw = readFileSync(f, 'utf8'), doc = parse(raw, { comment: false }), is404 = at === '404.html';
  const visible = parse(raw); visible.querySelectorAll('svg,style,script:not([type="application/ld+json"])').forEach(n => n.remove());
  const text = visible.toString();
  for (const [name, rx] of PRIVATE) for (const m of new Set(text.match(rx))) if (m !== publicEmail) warn(at, `possible ${name}, please review (${m.slice(0, 3)}…)`);

  if (!['en', 'vi'].includes(doc.querySelector('html')?.getAttribute('lang'))) err(at, 'html lang is missing');
  if (!doc.querySelector('title')?.text.trim()) err(at, 'title is missing');
  if (doc.querySelectorAll('h1').length !== 1) err(at, 'needs exactly one h1');
  let level = 0;
  for (const h of doc.querySelectorAll('h1,h2,h3,h4')) { const l = +h.tagName[1]; if (l > level + 1) err(at, `heading level jumps to h${l}: ${h.text.trim()}`); level = l; }
  for (const i of doc.querySelectorAll('img')) if (i.getAttribute('alt') === undefined) err(at, 'img without alt');
  for (const s of doc.querySelectorAll('svg')) if (s.getAttribute('aria-hidden') !== 'true' && !(s.getAttribute('role') === 'img' && s.getAttribute('aria-label'))) err(at, 'svg without a text alternative');
  for (const b of doc.querySelectorAll('a,button')) if (!b.text.trim() && !b.getAttribute('aria-label')) err(at, 'link or button without a name');
  for (const c of doc.querySelectorAll('input,select,textarea')) if (!c.closest('label') && !doc.querySelector(`label[for="${c.id}"]`)) err(at, `field ${c.id} without a label`);
  const seen = new Set(); for (const n of doc.querySelectorAll('[id]')) { if (seen.has(n.id)) err(at, `duplicate id ${n.id}`); seen.add(n.id); }

  const meta = p => doc.querySelector(`meta[property="${p}"]`)?.getAttribute('content');
  for (const p of ['og:title', 'og:description', 'og:type', 'og:image', ...(is404 ? [] : ['og:url'])]) if (!meta(p)) err(at, `${p} is missing`);
  if (!doc.querySelector('meta[name="description"]')?.getAttribute('content')) err(at, 'meta description is missing');
  try {
    const p = doc.querySelectorAll('script[type="application/ld+json"]').map(s => JSON.parse(s.text)).find(x => x['@type'] === 'Person');
    if (!p?.name || !p?.url) err(at, 'JSON-LD Person with name and url is missing');
  } catch { err(at, 'JSON-LD is not valid JSON'); }

  for (const a of doc.querySelectorAll('a[href],link[rel=icon],script[src]')) {
    const h = a.getAttribute('href') ?? a.getAttribute('src');
    if (/^(https?:|mailto:|#)/.test(h)) continue;
    if (base && !h.startsWith(base + '/')) { err(at, `link ignores the base path: ${h}`); continue; }
    const target = join(dist, h.slice(base.length).split('#')[0]);
    if (!existsSync(h.endsWith('/') ? join(target, 'index.html') : target)) err(at, `broken link: ${h}`);
  }
}
if (!existsSync(join(dist, 'og.png'))) err('og.png', 'share image is missing');

// Contrast of the token pairs that the stylesheet uses.
const css = readFileSync(join(root, 'design/tokens.css'), 'utf8');
const token = n => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const PAIRS = [['ink', 'paper'], ['ink', 'sage-soft'], ['ink', 'sheet'], ['muted', 'paper'], ['muted', 'sage-soft'], ['sage', 'paper'], ['sage', 'sage-soft'], ['sage', 'sheet'], ['slate', 'paper'], ['slate', 'sage-soft'], ['slate', 'sheet'], ['sheet', 'sage'], ['sheet', 'sage-deep'], ['on-deep', 'sage-deep'], ['field-line', 'paper', 3], ['field-line', 'sage-soft', 3]];
for (const [a, b, min = 4.5] of PAIRS) {
  if (!token(a) || !token(b)) { err('tokens.css', `missing token ${a} or ${b}`); continue; }
  const [x, y] = [lum(token(a)), lum(token(b))].sort((p, q) => q - p), r = (x + .05) / (y + .05);
  if (r < min) err('tokens.css', `${a} on ${b} is ${r.toFixed(2)}:1, needs ${min}:1`);
}

// One palette: tokens.css and tailwind.config.mjs must agree.
const { default: tw } = await import('../tailwind.config.mjs');
for (const [name, hex] of Object.entries(tw.theme.extend.colors)) if (token(name)?.toLowerCase() !== hex.toLowerCase()) err('tailwind.config.mjs', `${name} differs from design/tokens.css`);

// Stack lock: no UI framework or animation library.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
for (const d of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) if (/react|vue|svelte|solid-js|gsap|framer|motion|lottie|anime/i.test(d)) err('package.json', `${d} is not allowed in this project`);
if (!existsSync(join(dist, '.nojekyll'))) err('.nojekyll', 'missing from the build');

// Motion guard: only opacity and transform may move, and reduced motion must be honoured.
for (const f of ['design/tokens.css', 'src/styles/global.css', 'src/styles/interactions.css']) {
  const text = readFileSync(join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, value] of text.matchAll(/transition:([^;}]+)/g)) for (const part of value.split(',')) if (!/^\s*(opacity|transform)\b/.test(part)) err(f, `transition on something other than opacity or transform: ${part.trim()}`);
  if (/@keyframes/.test(text)) err(f, 'keyframe animations are not used on this site');
}
if (!/prefers-reduced-motion:\s*reduce/.test(readFileSync(join(root, 'src/styles/interactions.css'), 'utf8'))) err('interactions.css', 'reduced motion is not handled');
for (const f of pages.filter(f => relative(dist, f).includes('localization'))) {
  const doc = parse(readFileSync(f, 'utf8'));
}

const ci = process.env.GITHUB_ACTIONS;
for (const w of warnings) console.log(ci ? `::warning::${w}` : `warning: ${w}`);
for (const e of errors) console.log(ci ? `::error::${e}` : `ERROR: ${e}`);
console.log(errors.length ? `Audit failed: ${errors.length} error(s).` : `Audit passed: ${pages.length} pages, ${PAIRS.length} colour pairs, ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
