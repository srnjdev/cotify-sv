import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("output/qa", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
async function capture(name) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `output/qa/${name}.png` });
}
try {
  await page.goto("http://localhost:8081");
  await page
    .getByRole("button", { name: "Iniciar sesión", exact: true })
    .waitFor({ timeout: 90000 });
  assert.equal(
    await page.getByLabel("Correo electrónico", { exact: true }).inputValue(),
    "",
  );
  assert.equal(
    await page.getByLabel("Contraseña", { exact: true }).inputValue(),
    "",
  );
  await capture("01-acceso");
  await page.goto("http://localhost:8081/register");
  await page
    .getByLabel("Nombre completo", { exact: true })
    .fill("Técnico Visual");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill(`visual-${Date.now()}@cotify.test`);
  await page.getByLabel("Contraseña", { exact: true }).fill("Visual2026!");
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await page
    .getByText("Tu primer trabajo empieza aquí", { exact: true })
    .waitFor();
  await capture("02-inicio-vacio");
  await page.getByRole("tab", { name: "Cotizaciones", exact: true }).click();
  await page.getByText("Aún no tienes cotizaciones", { exact: true }).waitFor();
  await capture("03-cotizaciones-vacias");
  await page.getByRole("button", { name: "Emitidas", exact: true }).click();
  await page
    .getByText("Aún no has emitido cotizaciones", { exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Ver todas", exact: true }).click();
  await page.getByLabel("Buscar", { exact: true }).fill("no existe");
  await page
    .getByText("No encontramos coincidencias", { exact: true })
    .waitFor();
  await capture("03-busqueda-vacia");
  await page
    .getByRole("button", { name: "Limpiar búsqueda", exact: true })
    .click();
  assert.equal(
    await page.getByLabel("Buscar", { exact: true }).inputValue(),
    "",
  );
  await page.getByRole("tab", { name: "Nueva", exact: true }).click();
  assert.equal(
    await page.getByLabel("Nombre del cliente", { exact: true }).inputValue(),
    "",
  );
  assert.equal(
    await page.getByLabel("Nombre del trabajo", { exact: true }).inputValue(),
    "",
  );
  await capture("04-nueva-vacia");
  await page
    .getByLabel("Nombre del cliente", { exact: true })
    .fill("María López");
  await page
    .getByLabel("Nombre del trabajo", { exact: true })
    .fill("Instalación eléctrica");
  await page
    .getByRole("button", { name: "Continuar a ítems  →", exact: true })
    .click();
  await page.getByText("Todavía no hay insumos", { exact: true }).waitFor();
  await capture("05-items-vacios");
  for (const item of [
    { name: "Cable THHN #12", quantity: "20", cost: "1.25", sale: "1.75" },
    { name: "Breaker 20A", quantity: "2", cost: "12", sale: "17" },
  ]) {
    await page
      .getByRole("button", { name: "＋  Agregar insumo", exact: true })
      .click();
    await page.getByLabel("Nombre del ítem", { exact: true }).fill(item.name);
    await page.getByLabel("Cantidad", { exact: true }).fill(item.quantity);
    await page
      .getByLabel("Costo unitario ($)", { exact: true })
      .fill(item.cost);
    await page
      .getByLabel("Precio de venta unitario ($)", { exact: true })
      .fill(item.sale);
    await page
      .getByRole("button", { name: "Guardar ítem", exact: true })
      .click();
  }
  await capture("05-items");
  await page.getByRole("button", { name: "Mano de obra", exact: true }).click();
  await page.getByText("Sin mano de obra", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "＋  Agregar mano de obra", exact: true })
    .click();
  await page
    .getByLabel("Nombre del ítem", { exact: true })
    .fill("Mano de obra");
  await page
    .getByLabel("Precio de venta unitario ($)", { exact: true })
    .fill("120");
  await page.getByRole("button", { name: "Guardar ítem", exact: true }).click();
  await page
    .getByRole("button", { name: "Revisar cotización  →", exact: true })
    .click();
  await page.getByText("$189.00", { exact: true }).waitFor();
  await capture("06-resumen");
  await page
    .getByRole("button", { name: "Generar cotización PDF", exact: true })
    .click();
  await page
    .getByText("Cotización lista", { exact: true })
    .waitFor({ timeout: 30000 });
  await capture("07-pdf");
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Descargar PDF", exact: true })
    .click();
  await (await download).saveAs("output/qa/cotizacion.pdf");
  await page.goto("http://localhost:8081/profile");
  await page.getByText("Mi perfil", { exact: true }).waitFor();
  await capture("08-perfil");
  await page.goto("http://localhost:8081/documents");
  await page
    .getByText("Tus PDF, listos para descargar", { exact: true })
    .waitFor();
  await capture("08-documentos-vacios");
  await page.goto("http://localhost:8081/offline");
  await page.getByText("No hay cambios pendientes", { exact: true }).waitFor();
  await capture("09-sin-pendientes");
  assert.deepEqual(errors, []);
  console.log(
    "Empty states, clean forms, search/filter actions, complete manual quote creation and PDF download passed.",
  );
} finally {
  await browser.close();
}
