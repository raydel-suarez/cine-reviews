import { createBdd } from "playwright-bdd";
import { expect, test } from "../fixtures/index.js";
import { attachScreenshot } from "../utils/allure.js";

const STORAGE_KEY = "cierre_movie_reviews";

const { When, Then } = createBdd(test);

When(
  "publico una reseña con puntuación {int} y comentario {string}",
  async ({ movieDetailPage }, rating, comment) => {
    await movieDetailPage.addReview({ rating, comment });
  }
);

When("recargo la página", async ({ page }) => {
  await page.reload();
});

Then(
  "localStorage debería tener {int} reseña(s) guardada(s) para la película {string} con puntuación {int} y comentario {string}",
  async ({ page }, count, movieId, rating, comment) => {
    const stored = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    const reviews = JSON.parse(stored);

    expect(reviews).toHaveLength(count);
    expect(reviews[0]).toMatchObject({ movieId, rating, comment });
    await attachScreenshot(page, `localstorage-pelicula-${movieId}`);
  }
);
