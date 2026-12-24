/* Both languages are real pages, so switching works without this file.
   It remembers the choice and, on the next visit to the home page, opens that language. */
const KEY = 'site-lang', here = document.documentElement;
const link = document.querySelector('header .lang');
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

link?.addEventListener('click', () => {
  try { localStorage.setItem(KEY, link.hreflang); } catch { /* storage may be blocked */ }
});
// Only on arrival from outside, so links inside the site always go where they say.
if (here.dataset.page === 'home' && read() === link?.hreflang && !document.referrer.startsWith(location.origin)) location.replace(link.href);
