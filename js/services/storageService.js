// Capa de acceso a localStorage. Ningún otro módulo debe tocar localStorage directamente.

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`No se pudo leer "${key}" de localStorage`, err);
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`No se pudo escribir "${key}" en localStorage`, err);
  }
}
