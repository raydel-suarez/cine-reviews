// Router basado en hash, sin dependencias externas.
const routes = [
  { pattern: /^#\/movie\/(.+)$/, handler: (container, [, id]) => import("./components/MovieDetail.js").then((m) => m.renderMovieDetail(container, id)) },
  { pattern: /^#\/?$/, handler: (container) => import("./components/MovieList.js").then((m) => m.renderMovieList(container)) },
];

export function startRouter(container) {
  function render() {
    const hash = window.location.hash || "#/";
    const match = routes.find((route) => route.pattern.test(hash));

    if (!match) {
      window.location.hash = "#/";
      return;
    }

    const params = hash.match(match.pattern);
    match.handler(container, params);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("hashchange", render);
  render();
}
