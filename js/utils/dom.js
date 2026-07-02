// Helpers genéricos de creación de DOM, usados por todos los componentes.

export function createEl(tag, { classes = [], attrs = {}, text, html, children = [] } = {}) {
  const el = document.createElement(tag);

  if (classes.length) el.classList.add(...classes);

  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }

  if (text !== undefined) el.textContent = text;
  if (html !== undefined) el.innerHTML = html;

  for (const child of children) {
    if (child) el.appendChild(child);
  }

  return el;
}

export function clearEl(el) {
  el.innerHTML = "";
}

// Genera un tono HSL estable a partir de un string, usado para los pósters placeholder.
export function stringToHue(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}
