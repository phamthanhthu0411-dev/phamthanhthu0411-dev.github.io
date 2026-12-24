/** Citation text for unpublished and published outputs. Shared by the site and the export script. */
const word = { 'in-preparation': 'Manuscript in preparation', 'conference-paper': 'Accepted conference paper', thesis: 'Master’s thesis', published: '' };

export function apa(o) {
  const names = o.authors.map(a => `${a.family}, ${a.initials}`);
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}` : names[0];
  const year = `(${o.year ?? 'n.d.'}).`;
  if (o.status === 'thesis') return `${who} ${year} ${o.title.en} [Master’s thesis]. ${o.venue}.`;
  // APA 7: a work without a title is described in square brackets.
  const title = o.title ? `${o.title.en}${word[o.status] ? ` [${word[o.status]}]` : ''}.`
    : `[${o.description.en}${o.status === 'in-preparation' ? ', in preparation' : ''}].`;
  return [who, year, title, o.venue && `${o.venue}${o.volume ? `, ${o.volume}${o.issue ? `(${o.issue})` : ''}` : ''}${o.pages ? `, ${o.pages}` : ''}.`, o.doi && `https://doi.org/${o.doi}`].filter(Boolean).join(' ');
}

export function bibtex(o) {
  const esc = s => s.replace(/([&%#_$])/g, '\\$1');
  const type = o.status === 'published' ? 'article' : o.status === 'thesis' ? 'mastersthesis' : 'unpublished';
  const f = [['author', o.authors.map(a => `${a.family}, ${a.given}`).join(' and ')], ['title', `{${esc(o.title?.en ?? `[${o.description.en}]`)}}`]];
  if (o.year) f.push(['year', String(o.year)]);
  if (o.venue) f.push([type === 'article' ? 'journal' : type === 'mastersthesis' ? 'school' : 'howpublished', esc(o.venue)]);
  for (const [k, v] of [['volume', o.volume], ['number', o.issue], ['pages', o.pages]]) if (v) f.push([k, v]);
  if (type !== 'article' && type !== 'mastersthesis') f.push(['note', `${word[o.status]}${o.confirmed ? '' : '; provisional citation'}`]);
  if (o.doi) f.push(['doi', o.doi]);
  return `@${type}{${o.id},\n${f.map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`;
}
