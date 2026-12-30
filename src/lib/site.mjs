import en from '../../content/en.json';
import vi from '../../content/vi.json';
import data from '../../data/projects.json';
import writings from '../../data/writings.json';
import teaching from '../../data/teaching.json';
import classics from '../../data/classics.json';
import citations from '../../data/citations.json';
import cred from '../../data/credentials.json';
import contact from '../../data/contact.json';

export const copy = { en, vi };
export const { projects } = data;
export const outputs = citations.items;
export { cred, contact, writings, teaching, classics };
// The contact page exists only once an email is set (or in a preview build).
export const hasContact = Boolean(contact.email) || process.env.PREVIEW === '1';
export const pages = ['home', 'research', 'writing', 'teaching', 'localization', 'cv', ...(hasContact ? ['contact'] : [])];
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const path = (lang, page) => [lang === 'vi' && 'vi', page !== 'home' && page].filter(Boolean).join('/');
export const link = (lang, page) => { const p = path(lang, page); return `${base}/${p}${p ? '/' : ''}`; };
export const asset = f => `${base}/${f}`;
const month = (y, m, lang) => !m ? `${y}` : lang === 'vi' ? `${m}/${y}` : `${new Date(Date.UTC(y, m - 1)).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3)} ${y}`;
/** "2021 – 2024", or with startMonth and endMonth "Dec 2022 – Mar 2023". */
export const years = (x, lang) => {
  if (!x.start) return '';
  const from = month(x.start, x.startMonth, lang), to = x.end === 'present' ? copy[lang].ui.present : month(x.end, x.endMonth, lang);
  return from === to ? from : `${from} – ${to}`;
};
/** Newest first: current work, then by end year; undated last. */
export const recent = list => [...list].sort((a, b) => rank(b) - rank(a));
const rank = x => !x.start ? 0 : (x.end === 'present' ? 9999 : x.end) * 1e4 + x.start;
