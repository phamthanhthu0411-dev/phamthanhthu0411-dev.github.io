/* Academic CV: choose sections, then print exactly what is shown. */
import { say } from './a11y.js';

for (const box of document.querySelectorAll('[data-cv-controls]')) {
  const scope = box.closest('article'), checks = [...box.querySelectorAll('input')], print = scope.querySelector('[data-print]');
  const apply = announce => {
    for (const c of checks) scope.querySelector(`[data-cv="${c.value}"]`).hidden = !c.checked;
    const n = checks.filter(c => c.checked).length;
    print.disabled = !n;
    if (announce) say(box.querySelector('[role=status]'), n ? box.dataset.count.replace('{n}', n).replace('{total}', checks.length) : box.dataset.none);
  };
  box.onchange = () => apply(true);
  box.querySelector('[data-all]').onclick = () => { for (const c of checks) c.checked = true; apply(true); };
  print.onclick = () => window.print();
  apply(false);
}
