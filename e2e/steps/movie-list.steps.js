import { createBdd } from "playwright-bdd";
import { expect, test } from "../fixtures/index.js";
import { attachScreenshot } from "../utils/allure.js";

const { Then } = createBdd(test);

Then("debería ver al menos 10 películas", async ({ page, movieListPage }) => {
  expect(await movieListPage.count()).toBeGreaterThanOrEqual(10);
  await attachScreenshot(page, "listado-de-peliculas");
});

Then("la primera tarjeta debería mostrar título, año\\/género y puntuación", async ({
  movieListPage,
}) => {
  const firstCard = movieListPage.movieCards.first();
  await expect(firstCard.locator(".movie-card__title")).toBeVisible();
  await expect(firstCard.locator(".movie-card__meta")).toBeVisible();
  await expect(firstCard.locator(".star-rating--static")).toBeVisible();
});
