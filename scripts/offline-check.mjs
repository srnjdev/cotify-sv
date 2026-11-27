import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto("http://localhost:8081/register");
  await page
    .getByLabel("Nombre completo", { exact: true })
    .fill("Técnico Prueba");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill(`qa-${Date.now()}@cotify.test`);
  await page.getByLabel("Contraseña", { exact: true }).fill("Prueba2026!");
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await page.getByText("Buen día, Técnico", { exact: true }).waitFor();
  await page.getByRole("tab", { name: "Nueva", exact: true }).click();
  await page
    .getByLabel("Nombre del cliente", { exact: true })
    .fill("Cliente sin conexión");
  await page
    .getByLabel("Nombre del trabajo", { exact: true })
    .fill("Trabajo offline QA");
  await page.getByRole("button", { name: "Continuar a ítems  →" }).click();
  await page
    .getByRole("button", { name: "＋  Agregar insumo", exact: true })
    .click();
  await page
    .getByLabel("Nombre del ítem", { exact: true })
    .fill("Cable de prueba");
  await page.getByLabel("Cantidad", { exact: true }).fill("3");
  await page.getByLabel("Costo unitario ($)", { exact: true }).fill("0.10");
  await page
    .getByLabel("Precio de venta unitario ($)", { exact: true })
    .fill("0.30");
  await page.getByRole("button", { name: "Guardar ítem", exact: true }).click();
  await page.getByRole("button", { name: "Editar Cable de prueba" }).waitFor();
  await page.route("**/sync", (r) => r.abort());
  await page.getByRole("button", { name: "Revisar cotización  →" }).click();
  await page.getByText("$0.90", { exact: true }).first().waitFor();
  await page.reload();
  await page.getByText("Cliente sin conexión", { exact: true }).waitFor();
  await page.getByText("$0.90", { exact: true }).first().waitFor();
  console.log(
    "Offline draft survives a full reload with exact monetary totals",
  );
  await page.unroute("**/sync");
  await page
    .getByRole("button", { name: "Generar cotización PDF", exact: true })
    .click();
  await page
    .getByText("Cotización lista", { exact: true })
    .waitFor({ timeout: 30000 });
  const session = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem("cotify-session")),
  );
  const res = await ctx.request.get("http://localhost:3001/quotes", {
    headers: { Authorization: `Bearer ${session.token}` },
  });
  const data = await res.json();
  assert.equal(data.quotes.length, 1);
  assert.equal(data.quotes[0].client, "Cliente sin conexión");
  assert.equal(data.quotes[0].status, "Emitida");
  assert.equal(data.quotes[0].synced, true);
  await page.goto("http://localhost:8081/profile");
  await page
    .getByRole("button", { name: "Seguridad y contraseña", exact: false })
    .click();
  await page
    .getByLabel("Contraseña actual", { exact: true })
    .fill("Prueba2026!");
  await page
    .getByLabel("Nueva contraseña", { exact: true })
    .fill("NuevaPrueba2026!");
  await page
    .getByLabel("Confirmar contraseña", { exact: true })
    .fill("NuevaPrueba2026!");
  await page
    .getByRole("button", { name: "Actualizar contraseña", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Iniciar sesión", exact: true })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Registration, item creation, reconnection, PDF emission and password change passed",
  );
} catch (e) {
  await page.screenshot({ path: "output/qa/offline-failure.png" });
  console.log((await page.locator("body").innerText()).slice(-2500));
  throw e;
} finally {
  await browser.close();
}
