/* Shared helpers and the Motion & A11y Guard. */
document.documentElement.classList.add('has-js');

/** Announce text in a live region, even when the same text is said twice. */
export const say = (box, text) => { box.textContent = ''; requestAnimationFrame(() => { box.textContent = text; }); };

/** True while the visitor asks for less motion. Styles read data-motion. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const setMotion = () => { document.documentElement.dataset.motion = calm.matches ? 'reduce' : 'ok'; };
calm.addEventListener('change', setMotion);
setMotion();
