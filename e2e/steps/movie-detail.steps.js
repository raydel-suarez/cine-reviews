import { createBdd } from "playwright-bdd";
import { expect, test } from "../fixtures/index.js";
import { attachScreenshot } from "../utils/allure.js";

const { Then } = createBdd(test);

Then("debería ver el título {string}", async ({ page, movieDetailPage }, title) => {
  await expect(movieDetailPage.title).toHaveText(title);
  await attachScreenshot(page, `detalle-${title}`);
});

Then("la sinopsis debería mencionar {string}", async ({ movieDetailPage }, fragment) => {
  await expect(movieDetailPage.synopsis).toContainText(fragment);
});

Then("debería ver el mensaje {string}", async ({ page }, message) => {
  await expect(page.getByText(message)).toBeVisible();
  await attachScreenshot(page, `mensaje-${message}`);
});
