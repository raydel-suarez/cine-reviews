// Steps de navegación compartidos entre varias features.
import { createBdd } from "playwright-bdd";
import { expect, test } from "../fixtures/index.js";

const { Given, When, Then } = createBdd(test);

Given("que estoy en el listado de películas", async ({ movieListPage }) => {
  await movieListPage.goto();
});

Given("que estoy en el detalle de la película {string}", async ({ movieDetailPage }, movieId) => {
  await movieDetailPage.goto(movieId);
});

When("hago clic en la película {string}", async ({ movieListPage }, title) => {
  await movieListPage.openMovie(title);
});

When('hago clic en el enlace "Volver al listado"', async ({ movieDetailPage }) => {
  await movieDetailPage.backLink.click();
});

Then("debería ver el listado de películas", async ({ page }) => {
  await expect(page.locator(".movie-grid")).toBeVisible();
});

Then("debería ver el detalle de {string}", async ({ movieDetailPage }, title) => {
  await expect(movieDetailPage.title).toHaveText(title);
});
