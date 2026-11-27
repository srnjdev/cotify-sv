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
    .filter({ visible: true })
    .fill("Auditor Local");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .filter({ visible: true })
    .fill(`audit-${Date.now()}@cotify.test`);
  await page
    .getByLabel("Contraseña", { exact: true })
    .filter({ visible: true })
    .fill("Auditoria2026!");
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await page
    .getByText("Tu primer trabajo empieza aquí", { exact: true })
    .waitFor();
  await page.getByRole("tab", { name: "Nueva", exact: true }).click();
  await page
    .getByLabel("Nombre del cliente", { exact: true })
    .filter({ visible: true })
    .fill("  Cliente de auditoría  ");
  await page
    .getByLabel("Nombre del trabajo", { exact: true })
    .filter({ visible: true })
    .fill("  Trabajo A  ");
  await page
    .getByRole("button", { name: "Continuar a ítems  →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "＋  Agregar insumo", exact: true })
    .click();
  await page
    .getByLabel("Nombre del ítem", { exact: true })
    .filter({ visible: true })
    .fill("Fracción exacta");
  await page
    .getByLabel("Cantidad", { exact: true })
    .filter({ visible: true })
    .fill("0.58");
  await page
    .getByLabel("Costo unitario ($)", { exact: true })
    .filter({ visible: true })
    .fill("0.25");
  await page
    .getByLabel("Ganancia sobre costo (%)", { exact: true })
    .filter({ visible: true })
    .fill("100");
  await page
    .getByRole("button", { name: "Aplicar porcentaje", exact: true })
    .click();
  assert.equal(
    await page
      .getByLabel("Precio de venta unitario ($)", { exact: true })
      .filter({ visible: true })
      .inputValue(),
    "0.50",
  );
  await page.getByRole("button", { name: "Guardar ítem", exact: true }).click();
  await page.getByText("Costo $0.15", { exact: true }).waitFor();
  await page.getByText("Venta $0.29", { exact: true }).waitFor();
  await page
    .getByText("Ganancia $0.14 · 100% sobre costo", { exact: true })
    .waitFor();
  // Leave before clicking Review: edits must already be saved in the quote list.
  await page.getByRole("tab", { name: "Cotizaciones", exact: true }).click();
  await page
    .getByRole("button", { name: "Abrir Trabajo A", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Continuar a ítems  →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Editar Fracción exacta", exact: true })
    .waitFor();
  // A new quote must not reopen the existing draft.
  await page.getByRole("tab", { name: "Nueva", exact: true }).click();
  assert.equal(
    await page
      .getByLabel("Nombre del cliente", { exact: true })
      .filter({ visible: true })
      .inputValue(),
    "",
  );
  assert.equal(
    await page
      .getByLabel("Nombre del trabajo", { exact: true })
      .filter({ visible: true })
      .inputValue(),
    "",
  );
  await page
    .getByLabel("Nombre del cliente", { exact: true })
    .filter({ visible: true })
    .fill("Segundo cliente");
  await page
    .getByLabel("Nombre del trabajo", { exact: true })
    .filter({ visible: true })
    .fill("Trabajo B");
  await page.getByRole("tab", { name: "Cotizaciones", exact: true }).click();
  await page
    .getByRole("button", { name: "Abrir Trabajo A", exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Abrir Trabajo B", exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Abrir Trabajo A", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Continuar a ítems  →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Editar Fracción exacta", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Eliminar ítem", exact: true })
    .click();
  await page.getByText("Todavía no hay insumos", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("Todavía no hay insumos", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "＋  Agregar insumo", exact: true })
    .click();
  await page
    .getByLabel("Nombre del ítem", { exact: true })
    .filter({ visible: true })
    .fill("Cable");
  await page
    .getByLabel("Cantidad", { exact: true })
    .filter({ visible: true })
    .fill("2");
  await page
    .getByLabel("Costo unitario ($)", { exact: true })
    .filter({ visible: true })
    .fill("12");
  await page
    .getByLabel("Ganancia sobre costo (%)", { exact: true })
    .filter({ visible: true })
    .fill("25");
  await page
    .getByRole("button", { name: "Aplicar porcentaje", exact: true })
    .click();
  assert.equal(
    await page
      .getByLabel("Precio de venta unitario ($)", { exact: true })
      .filter({ visible: true })
      .inputValue(),
    "15.00",
  );
  await page.getByRole("button", { name: "Guardar ítem", exact: true }).click();
  await page
    .getByRole("button", { name: "Revisar cotización  →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Generar cotización PDF", exact: true })
    .click();
  await page
    .getByText("Cotización lista", { exact: true })
    .waitFor({ timeout: 30000 });
  const s = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem("cotify-session")),
  );
  const r = await ctx.request.get("http://localhost:3001/quotes", {
    headers: { Authorization: `Bearer ${s.token}` },
  });
  const { quotes } = await r.json();
  assert.equal(quotes.length, 2);
  const q = quotes.find((q) => q.title === "Trabajo A");
  assert.equal(q.items[0].saleCents, 1500);
  assert.equal(q.items[0].quantity, 2);
  assert.equal(q.client, "Cliente de auditoría");
  assert.equal(q.status, "Emitida");
  assert.deepEqual(errors, []);
  console.log(
    "Local audit passed: exact decimal rounding, editable percentage, autosave, new independent quote, item deletion across reload, trimmed fields and PDF emission.",
  );
} catch (e) {
  await page.screenshot({ path: "output/qa/local-audit-failure.png" });
  console.log((await page.locator("body").innerText()).slice(-1800));
  throw e;
} finally {
  await browser.close();
}
