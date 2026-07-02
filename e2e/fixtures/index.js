// Fixtures compartidas: inyectan los Page Objects y aíslan cada test
// limpiando el localStorage (las reseñas persisten ahí entre tests si no se hace).
// El `test` base viene de playwright-bdd (no de @playwright/test): agrega las
// fixtures internas que createBdd() necesita para vincular los steps de Gherkin
// a los escenarios generados.
import { expect } from "@playwright/test";
import { test as base } from "playwright-bdd";
import { MovieListPage } from "../pages/MovieListPage.js";
import { MovieDetailPage } from "../pages/MovieDetailPage.js";

export const test = base.extend({
  resetAppState: [
    async ({ page, baseURL }, use) => {
      await page.goto(baseURL);
      // El router (js/router.js) resuelve la vista inicial con un import() dinámico
      // y no cancela renders en curso: si cambiamos de hash antes de que termine,
      // ese import puede resolverse después y pisar la vista que sí queríamos. Por
      // eso esperamos a que el listado inicial termine de renderizar antes de seguir.
      await page.waitForSelector(".movie-grid");
      await page.evaluate(() => window.localStorage.clear());
      await use();
    },
    { auto: true },
  ],

  movieListPage: async ({ page }, use) => {
    await use(new MovieListPage(page));
  },

  movieDetailPage: async ({ page }, use) => {
    await use(new MovieDetailPage(page));
  },
});

export { expect };
