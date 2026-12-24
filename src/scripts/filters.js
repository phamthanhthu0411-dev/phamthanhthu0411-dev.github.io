/* Research page: theme and year filters, and LensToggle. */
import { say } from './a11y.js';

for (const box of document.querySelectorAll('[data-filter]')) {
  const items = [...box.querySelectorAll('.project')], buttons = [...box.querySelectorAll('[data-topic]')];
  const year = box.querySelector('select'), empty = box.querySelector('[data-empty]');
  let topic = '';
  const apply = () => {
    let n = 0;
    for (const i of items) {
      const { topics, periods } = i.dataset, y = +(year?.value ?? 0);
      const ok = (!topic || topics.split(' ').includes(topic)) && (!y || periods.split(' ').some(p => { const [from, to] = p.split('-'); return +from <= y && +to >= y; }));
      i.hidden = !ok; if (ok) n++;
    }
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.topic === topic);
    box.querySelector('[data-status]').textContent = box.dataset.count.replace('{n}', n).replace('{total}', items.length) + '.';
    empty.hidden = n > 0;
  };
  for (const b of buttons) b.onclick = () => { topic = b.dataset.topic; apply(); };
  if (year) year.onchange = apply;
  box.querySelector('[data-clear]').onclick = () => { topic = ''; if (year) year.value = ''; apply(); buttons[0].focus(); };
  apply();
}

for (const set of document.querySelectorAll('[data-lens-toggle]')) {
  const scope = set.closest('section');
  const apply = (lens, name) => {
    for (const e of scope.querySelectorAll('[data-lens]')) e.hidden = e.dataset.lens !== lens;
    if (name) say(set.querySelector('[role=status]'), set.dataset.now.replace('{x}', name));
  };
  set.onchange = e => apply(e.target.value, e.target.nextElementSibling.textContent);
  set.querySelector('[value=plain]').checked = true;
  apply('plain');
}
