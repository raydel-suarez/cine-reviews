// Adjunta una captura de pantalla al escenario actual en el reporte Allure.
// Se usa en los checkpoints de los steps que representan un estado visual
// relevante (listado cargado, detalle de película, errores de validación,
// reseña publicada, estado tras recargar), no en todos los pasos.
import { attachment, ContentType } from "allure-js-commons";

export async function attachScreenshot(page, name) {
  const buffer = await page.screenshot({ fullPage: true });
  await attachment(name, buffer, ContentType.PNG);
}
