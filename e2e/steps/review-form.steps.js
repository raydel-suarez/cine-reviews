import { createBdd } from "playwright-bdd";
import { expect, test } from "../fixtures/index.js";
import { attachScreenshot } from "../utils/allure.js";

const { When, Then } = createBdd(test);

When("escribo el comentario {string}", async ({ movieDetailPage }, comment) => {
  await movieDetailPage.fillComment(comment);
});

When("selecciono una puntuación de {int} estrellas", async ({ movieDetailPage }, rating) => {
  await movieDetailPage.selectRating(rating);
});

When("publico la reseña", async ({ movieDetailPage }) => {
  await movieDetailPage.submit();
});

When(
  "selecciono la estrella {int} con la tecla {string}",
  async ({ movieDetailPage, page }, starNumber, key) => {
    await movieDetailPage.stars.nth(starNumber - 1).focus();
    await page.keyboard.press(key);
  }
);

Then("debería ver el error {string}", async ({ page, movieDetailPage }, message) => {
  await expect(movieDetailPage.errorMessage).toHaveText(message);
  await attachScreenshot(page, `error-validacion-${message}`);
});

Then("no debería haber reseñas todavía", async ({ movieDetailPage }) => {
  await expect(movieDetailPage.emptyReviewsMessage).toBeVisible();
});

Then("debería haber {int} reseña(s)", async ({ page, movieDetailPage }, count) => {
  await expect(movieDetailPage.reviewItems).toHaveCount(count);
  await attachScreenshot(page, `resenas-count-${count}`);
});

Then("la reseña debería contener el texto {string}", async ({ movieDetailPage }, text) => {
  await expect(movieDetailPage.reviewItems.first()).toContainText(text);
});

Then("el formulario debería quedar vacío", async ({ movieDetailPage }) => {
  await expect(movieDetailPage.commentInput).toHaveValue("");
});
