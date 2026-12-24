/* TrajectoryExplorer: roving focus, one open panel, connection lines. */
import { say } from './a11y.js';

for (const root of document.querySelectorAll('[data-trajectory]')) {
  const nodes = [...root.querySelectorAll('[data-node]')], byId = Object.fromEntries(nodes.map(n => [n.dataset.node, n]));
  const links = JSON.parse(root.dataset.links), svg = root.querySelector('.tx-lines svg'), status = root.querySelector('[data-say]');
  const panel = n => document.getElementById(n.getAttribute('aria-controls'));
  const wide = () => getComputedStyle(nodes[0].parentElement).display === 'contents';
  let active = null;

  const focus = n => { for (const x of nodes) x.tabIndex = x === n ? 0 : -1; n.focus(); };
  const open = (n, announce = true) => {
    active = n;
    for (const x of nodes) {
      const near = n && links.some(l => l.includes(x.dataset.node) && l.includes(n.dataset.node));
      x.setAttribute('aria-expanded', x === n); panel(x).hidden = x !== n;
      x.classList.toggle('is-near', Boolean(near && x !== n));
    }
    root.classList.toggle('has-active', Boolean(n));
    if (announce) say(status, n ? [...panel(n).querySelectorAll('h3, h3 ~ p')].map(e => e.textContent).join('. ') : '');
    draw();
  };
  const draw = () => {
    if (!wide()) return svg.replaceChildren();
    const box = svg.getBoundingClientRect();
    svg.replaceChildren(...links.map(([a, b]) => {
      const p = byId[a].getBoundingClientRect(), q = byId[b].getBoundingClientRect(), down = q.top > p.top ? 1 : 0;
      // Leave from the end of the earlier bar and arrive at the start of the later one.
      const x1 = Math.min(p.right, Math.max(p.left + 14, q.left + 6)) - 14 - box.left, x2 = q.left + 14 - box.left;
      const y1 = (down ? p.bottom : p.top) - box.top, y2 = (down ? q.top : q.bottom) - box.top, mid = (y1 + y2) / 2;
      const flat = Math.abs(p.top - q.top) < 4, y = (p.top + p.bottom) / 2 - box.top;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', flat ? `M${p.right - box.left} ${y}H${q.left - box.left}` : `M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`);
      if (active && [a, b].includes(active.dataset.node)) path.classList.add('on');
      return path;
    }));
  };
  const move = (n, key) => {
    const i = nodes.indexOf(n), step = d => nodes[Math.min(nodes.length - 1, Math.max(0, i + d))];
    if (key === 'Home') return nodes[0];
    if (key === 'End') return nodes.at(-1);
    if (key === 'ArrowRight') return step(1);
    if (key === 'ArrowLeft') return step(-1);
    const d = key === 'ArrowDown' ? 1 : -1;
    if (!wide()) return step(d);
    const mid = e => { const r = e.getBoundingClientRect(); return (r.left + r.right) / 2; };
    const others = nodes.filter(x => (x.dataset.row - n.dataset.row) * d > 0);
    return others.sort((a, b) => Math.abs(a.dataset.row - n.dataset.row) - Math.abs(b.dataset.row - n.dataset.row) || Math.abs(mid(a) - mid(n)) - Math.abs(mid(b) - mid(n)))[0] ?? n;
  };
  for (const n of nodes) {
    n.onclick = () => { focus(n); open(active === n ? null : n); };
    n.onkeydown = e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault(); focus(move(n, e.key));
    };
  }
  const close = () => { const n = active; if (n) { open(null); focus(n); } };
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && active) { e.preventDefault(); close(); } });
  for (const b of root.querySelectorAll('[data-close]')) b.onclick = close;
  for (const b of root.querySelectorAll('[data-go]')) b.onclick = () => { open(byId[b.dataset.go]); focus(byId[b.dataset.go]); };
  open(byId.degree ?? nodes[0], false);
  nodes.forEach(x => { x.tabIndex = x === active ? 0 : -1; });
  const resize = new ResizeObserver(draw); resize.observe(root);
}
