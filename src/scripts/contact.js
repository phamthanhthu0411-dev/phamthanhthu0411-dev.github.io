/* Contact form (opens the visitor's own email app) and the fit check drawer. */

async function copyText(button, text) {
  const label = button.dataset.label ??= button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = button.dataset.done; }
  catch { button.textContent = button.dataset.fail || label; }
  setTimeout(() => { button.textContent = label; }, 2000);
}

for (const form of document.querySelectorAll('form[data-mail]')) {
  const { name, topic, message } = form.elements, error = form.querySelector('[data-error]');
  const body = () => {
    const ok = message.value.trim();
    error.textContent = ok ? '' : form.dataset.required;
    if (!ok) message.focus();
    return ok && [ok, name.value.trim()].filter(Boolean).join('\n\n');
  };
  form.onsubmit = e => {
    e.preventDefault();
    const text = body();
    if (text && form.dataset.mail) location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(topic.value)}&body=${encodeURIComponent(text)}`;
  };
  const copy = form.querySelector('[data-copymsg]');
  copy.onclick = () => { const text = body(); if (text) copyText(copy, text); };
}

for (const drawer of document.querySelectorAll('[data-fit]')) {
  const scope = drawer.closest('section'), form = scope.querySelector('form'), opener = scope.querySelector('[data-fit-open]');
  const answers = [...drawer.querySelectorAll('[data-answer]')], go = drawer.querySelector('[data-go-form]');
  const show = id => {
    for (const a of answers) a.hidden = a.dataset.answer !== id;
    const topic = answers.find(a => a.dataset.answer === id)?.dataset.topic;
    go.hidden = topic === undefined; go.dataset.topic = topic ?? '';
  };
  opener.onclick = () => { drawer.showModal(); opener.setAttribute('aria-expanded', 'true'); };
  drawer.onchange = e => show(e.target.value);
  // <dialog> traps focus, closes on Escape and gives focus back to the opener.
  drawer.onclose = () => opener.setAttribute('aria-expanded', 'false');
  drawer.onclick = e => { if (e.target === drawer) drawer.close(); };
  drawer.querySelector('[data-close]').onclick = () => drawer.close();
  go.onclick = () => { form.elements.topic.selectedIndex = +go.dataset.topic; drawer.close(); form.elements.message.focus(); };
  show(drawer.querySelector('input:checked')?.value);
}
