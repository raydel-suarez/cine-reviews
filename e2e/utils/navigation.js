// En WebKit, page.goto() a una URL que solo difiere en el fragmento (p.ej. "/#/movie/3")
// respecto a la URL actual a veces no dispara "hashchange", así que el router
// (js/router.js) nunca vuelve a renderizar. Asignar location.hash directamente
// sí dispara "hashchange" de forma fiable en Chromium, Firefox y WebKit.
export async function gotoHash(page, hash) {
  await page.evaluate((h) => {
    window.location.hash = h;
  }, hash);
}
