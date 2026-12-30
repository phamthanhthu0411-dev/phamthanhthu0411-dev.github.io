/** Checks data/*.json and content/*.json. Errors stop the build; warnings list what is still unknown. */
import { readFileSync, writeFileSync } from 'node:fs';
import { apa, bibtex } from '../src/lib/cite.mjs';
const root = new URL('../', import.meta.url);
const read = f => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const errors = [], warnings = [];

// npm run citations: rewrite the APA and BibTeX text in data/citations.json from its fields.
const citations = read('data/citations.json');
if (process.argv.includes('--write-citations')) {
  for (const o of citations.items) { o.apa = apa(o); o.bibtex = bibtex(o); }
  writeFileSync(new URL('data/citations.json', root), JSON.stringify(citations, null, 2) + '\n');
}
const need = (ok, msg) => { if (!ok) errors.push(msg); };

const [en, vi, data, cred, contact] = ['content/en.json', 'content/vi.json', 'data/projects.json', 'data/credentials.json', 'data/contact.json'].map(read);
data.outputs = citations.items;
const THIS_YEAR = new Date().getFullYear();

// 1. Both languages have the same keys, none empty.
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[p + k, v]]);
const [E, V] = [en, vi].map(x => new Map(flat(x)));
for (const [k, v] of E) { need(V.has(k), `vi.json is missing ${k}`); need(String(v).trim(), `en.json: ${k} is empty`); }
for (const [k, v] of V) { need(E.has(k), `en.json is missing ${k}`); need(String(v).trim(), `vi.json: ${k} is empty`); }

// 2. Shared rules.
const both = (v, at) => need(v?.en?.trim() && v?.vi?.trim(), `${at} needs both en and vi`);
const period = (x, at) => {
  if (x.start == null) { need(x.end == null, `${at}: end without start`); warnings.push(`${at}: year not confirmed`); return; }
  need(Number.isInteger(x.start) && x.start >= 1990 && x.start <= THIS_YEAR, `${at}: bad start ${x.start}`);
  for (const m of ['startMonth', 'endMonth']) need(x[m] == null || (Number.isInteger(x[m]) && x[m] >= 1 && x[m] <= 12), `${at}: bad ${m}`);
  need(x.end === 'present' || (Number.isInteger(x.end) && x.end >= x.start && x.end <= THIS_YEAR), `${at}: bad end ${x.end}`);
};
const unique = (list, name) => { const s = new Set(); for (const x of list) { need(!s.has(x.id), `${name}: duplicate id ${x.id}`); s.add(x.id); } return s; };

// 3. Projects.
const ids = unique(data.projects, 'projects');
for (const p of data.projects) {
  const at = `project ${p.id}`;
  period(p, at);
  for (const f of ['title', 'role', 'summary']) both(p[f], `${at}.${f}`);
  for (const x of p.periods ?? []) { period(x, `${at}.periods`); both(x.role, `${at}.periods.role`); need(x.org, `${at}.periods: needs an organization`); }
  need(p.group in en.work.groups, `${at}: unknown group ${p.group}`);
  need(p.methods?.length, `${at}: needs a method`);
  for (const t of p.topics) need(t in en.topics, `${at}: unknown topic ${t}`);
  for (const m of p.methods ?? []) need(m in en.methods, `${at}: unknown method ${m}`);
}

// 4. Agreed facts that later edits must not change by accident.
const FACTS = { freelance: [2013, 'present'], 'better-diets': [2026, 2026], rmit: [2026, 2026], coordination: [2016, 2023] };
for (const [id, [s, e]] of Object.entries(FACTS)) {
  const p = data.projects.find(x => x.id === id);
  need(p && p.start === s && p.end === e, `project ${id}: expected ${s} to ${e}. If this really changed, update FACTS too.`);
}
for (const id of ['thesis']) need(ids.has(id), `project ${id} is missing`);

// 5. Outputs: unpublished work must never look published.
unique(data.outputs, 'outputs');
need(data.outputs.length === 3, 'outputs: the author wants exactly three (article, ICEF paper, thesis)');
for (const o of data.outputs) {
  const at = `output ${o.id}`;
  need(ids.has(o.project), `${at}: unknown project ${o.project}`);
  need(['in-preparation', 'conference-paper', 'thesis', 'published'].includes(o.status), `${at}: unknown status ${o.status}`);
  need(o.authors?.length && o.authors.every(a => a.family && a.given && a.initials), `${at}: incomplete author`);
  need(o.authors?.some(a => /^Ph[aạ]m$/.test(a.family) && a.initials === 'T. T. T.'), `${at}: the site owner is not among the authors`);
  if (o.contribution) both(o.contribution, `${at}.contribution`);
  both(o.description, `${at}.description`);
  if (o.title) both(o.title, `${at}.title`);
  if (o.status === 'published') need(o.title && o.year && o.venue && o.doi && o.confirmed, `${at}: published work needs title, year, venue, doi and confirmed: true`);
  else need(!o.doi, `${at}: only published work may have a DOI`);
  if (o.status === 'in-preparation') need(!o.venue, `${at}: a manuscript in preparation must not name a journal`);
  need(o.apa === apa(o) && o.bibtex === bibtex(o), `${at}: citation text is out of date, run npm run citations`);
  if (!o.confirmed) warnings.push(`${at}: citation not confirmed`);
}

// Graduate writing: student work, described but never shown as published.
const writings = read('data/writings.json');
unique(writings, 'writings');
for (const w of writings) {
  const at = `writing ${w.id}`;
  for (const f of ['title', 'summary']) both(w[f], `${at}.${f}`);
  need(w.year >= 2018 && w.year <= 2020, `${at}: year is outside the master’s degree`);
  need(w.kind in en.writing.kinds, `${at}: unknown kind ${w.kind}`);
  need(w.authorship in en.writing.authorship, `${at}: unknown authorship ${w.authorship}`);
  for (const t of w.topics) need(t in en.topics, `${at}: unknown topic ${t}`);
}

// Teaching: bilingual, with matching lists.
const teaching = read('data/teaching.json');
unique(teaching, 'teaching');
for (const t of teaching) {
  const at = `teaching ${t.id}`;
  period(t, at);
  for (const f of ['title', 'audience', 'summary']) both(t[f], `${at}.${f}`);
  for (const f of ['sessions', 'activities']) if (t[f]) need(t[f].en.length === t[f].vi.length, `${at}.${f}: en and vi lists differ in length`);
}

// Confucian sources on the Teaching page.
const cl = read('data/classics.json');
need(cl.virtues.length === 8 && cl.constants.length === 5, 'classics: expected 8 virtues and 5 constants');
for (const [k, fields] of [['virtues', ['name', 'body']], ['passages', ['theme', 'body']], ['constants', ['emotion', 'virtue']]])
  cl[k].forEach((x, i) => { const at = `classics.${k} ${i + 1}`; need(/^[\p{Script=Han}，]+$/u.test(x.han ?? ''), `${at}: Chinese text is missing`); for (const f of fields) both(x[f], `${at}.${f}`); });

// Interactive modules.
const tx = read('data/trajectory.json');
unique(tx.rows, 'trajectory');
for (const r of tx.rows) {
  both(r.title, `trajectory ${r.id}.title`); need(r.items?.length, `trajectory ${r.id}: no items`);
  if (r.start) period(r, `trajectory ${r.id}`);
  r.items.forEach((x, i) => { const at = `trajectory ${r.id}, item ${i + 1}`; period(x, at); both(x.title, `${at}.title`); both(x.body, `${at}.body`); need(x.start >= tx.from, `${at}: starts before ${tx.from}`); });
}
for (const p of data.projects.filter(p => p.research)) for (const k of ['method', 'ethics']) both(p.lenses?.[k], `project ${p.id}.lenses.${k}`);

// 6. Credentials and contact.
both(cred.summary, 'credentials.summary');
cred.skills.forEach((x, i) => { both(x.title, `skill ${i + 1}.title`); both(x.body, `skill ${i + 1}.body`); });
for (const k of ['experience', 'language', 'education']) {
  unique(cred[k], k);
  for (const c of cred[k]) {
    const at = `${k} ${c.id}`;
    // A degree in progress may carry its expected final year.
    period(k === 'education' && c.end > THIS_YEAR && c.end <= THIS_YEAR + 6 ? { ...c, end: 'present' } : c, at);
    both(c.title, `${at}.title`); both(c.org, `${at}.org`);
    if (c.points) need(c.points.en.length === c.points.vi.length, `${at}.points: en and vi lists differ in length`);
  }
}
for (const k of ['tools', 'languages']) need(cred[k].en.length === cred[k].vi.length, `${k}: en and vi lists differ in length`);
if (!contact.email) warnings.push('contact.email is empty: the contact page will not be published');
else need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email), 'contact.email is not an email address');
for (const k of ['linkedin', 'orcid']) need(!contact[k] || contact[k].startsWith('https://'), `contact.${k} must start with https://`);

for (const w of warnings) console.log('warning:', w);
for (const e of errors) console.error('ERROR:', e);
console.log(errors.length ? `Data check failed: ${errors.length} error(s).` : `Data check passed: ${data.projects.length} projects, ${data.outputs.length} outputs, ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
