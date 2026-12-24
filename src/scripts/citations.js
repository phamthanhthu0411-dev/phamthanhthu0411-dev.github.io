/* CitationPopover: non-modal dialog, format choice, copy with a spoken result. */
import { calm, say } from './a11y.js';

const cites = [...document.querySelectorAll('[data-cite]')].map(box => {
  const button = box.querySelector('[data-open]'), pop = box.querySelector('[role=dialog]'), status = box.querySelector('[role=status]');
  const reveal = () => pop.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  const shown = () => pop.querySelector('pre:not([hidden])');
  const toggle = (on, back = true) => {
    if (on === !pop.hidden) return;
    if (on) for (const c of cites) if (c.box !== box) c.toggle(false, false);
    pop.hidden = !on; button.setAttribute('aria-expanded', on); status.textContent = '';
    if (on) { pop.querySelector('input:checked').focus({ preventScroll: true }); reveal(); }
    else if (back) button.focus();
  };
  button.onclick = () => toggle(pop.hidden);
  box.querySelector('[data-close]').onclick = () => toggle(false);
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); toggle(false); } });
  box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) toggle(false, false); });
  pop.addEventListener('change', e => { for (const p of pop.querySelectorAll('pre')) p.hidden = p.dataset.format !== e.target.value; status.textContent = ''; reveal(); });
  box.querySelector('[data-copy-cite]').onclick = async () => {
    try { await navigator.clipboard.writeText(shown().textContent); say(status, box.dataset.done.replace('{x}', shown().dataset.format)); }
    catch { getSelection().selectAllChildren(shown()); say(status, box.dataset.fail); }
  };
  return { box, toggle };
});
document.addEventListener('pointerdown', e => { for (const c of cites) if (!c.box.contains(e.target)) c.toggle(false, false); });
