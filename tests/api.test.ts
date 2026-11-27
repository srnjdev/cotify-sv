import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";
import { createPdfApp } from "../pdf-service/app.ts";
import { openDatabase } from "../server/db.ts";
import { exampleItems } from "../shared/domain.ts";
test("complete API flow: auth, isolation, sync, conflicts, PDF, password revocation", async (t) => {
  const db = openDatabase(":memory:");
  const pdf = createPdfApp("test-pdf-secret").listen(0, "127.0.0.1");
  await new Promise<void>((r) => pdf.once("listening", r));
  const pdfUrl = `http://127.0.0.1:${(pdf.address() as AddressInfo).port}`;
  const server = createApp({
    db,
    jwtSecret: "test-secret-".repeat(5),
    pdfSecret: "test-pdf-secret",
    pdfUrl,
    corsOrigin: "http://localhost:8081",
  }).listen(0, "127.0.0.1");
  await new Promise<void>((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  t.after(() => {
    server.close();
    pdf.close();
    db.close();
  });
  async function api(path: string, token?: string, body?: unknown) {
    return fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }
  const register = await api("/auth/register", undefined, {
    name: "Sergio",
    email: "sergio@test.sv",
    password: "Segura123!",
  });
  assert.equal(register.status, 201);
  const a = await register.json();
  const b = await (
    await api("/auth/register", undefined, {
      name: "Otro",
      email: "otro@test.sv",
      password: "Segura123!",
    })
  ).json();
  assert.equal((await api("/quotes")).status, 401);
  assert.equal(
    (
      await api("/auth/login", undefined, {
        email: "sergio@test.sv",
        password: "incorrecta",
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await api("/auth/register", undefined, {
        name: "Sergio",
        email: "sergio@test.sv",
        password: "Segura123!",
      })
    ).status,
    409,
  );
  const quote = {
    id: "quote-1",
    code: "",
    client: "María López",
    title: "Instalación eléctrica",
    phone: "+503 7000 0000",
    description: "Prueba",
    status: "Emitida",
    items: exampleItems,
    updatedAt: new Date().toISOString(),
    revision: 0,
  };
  const first = await (
    await api("/sync", a.token, { changes: [quote] })
  ).json();
  assert.equal(first.accepted.length, 1);
  assert.equal(first.quotes[0].revision, 1);
  assert.match(first.quotes[0].code, /^COT-/);
  const repeated = await (
    await api("/sync", a.token, { changes: [quote] })
  ).json();
  assert.equal(
    repeated.accepted[0].revision,
    1,
    "lost-response retry must be idempotent",
  );
  const isolated = await (await api("/quotes", b.token)).json();
  assert.equal(isolated.quotes.length, 0);
  assert.equal((await api("/quotes/quote-1/pdf", b.token)).status, 404);
  const dashboard = await (await api("/dashboard", a.token)).json();
  assert.equal(dashboard.final, 18900);
  assert.equal(dashboard.profit, 14000);
  const conflict = await (
    await api("/sync", a.token, {
      changes: [{ ...quote, title: "Stale edit" }],
    })
  ).json();
  assert.equal(conflict.conflicts.length, 1);
  assert.equal(conflict.quotes[0].title, quote.title);
  const invalid = await api("/sync", a.token, {
    changes: [{ ...quote, items: [{ ...exampleItems[0], quantity: -1 }] }],
  });
  assert.equal(invalid.status, 400);
  const response = await api("/quotes/quote-1/pdf", a.token);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/pdf");
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
  assert.ok(bytes.length > 1000);
  const badPdf = await fetch(pdfUrl + "/render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quote, technician: "X" }),
  });
  assert.equal(badPdf.status, 401);
  const change = await api("/auth/password", a.token, {
    currentPassword: "Segura123!",
    password: "NuevaSegura123!",
  });
  assert.equal(change.status, 200);
  assert.equal((await api("/quotes", a.token)).status, 401);
  assert.equal(
    (
      await api("/auth/login", undefined, {
        email: "sergio@test.sv",
        password: "NuevaSegura123!",
      })
    ).status,
    200,
  );
});
