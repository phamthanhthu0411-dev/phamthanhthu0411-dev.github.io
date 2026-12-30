/* Trajectory chart: rows open and close by themselves (<details>). Escape closes the open row. */
for (const root of document.querySelectorAll('[data-trajectory]')) {
  root.addEventListener('keydown', e => {
    const row = root.querySelector('details[open]');
    if (e.key === 'Escape' && row) { row.open = false; row.querySelector('summary').focus(); }
  });
}
