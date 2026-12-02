import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp } from "../server/app.ts";
import { createPdfApp } from "../pdf-service/app.ts";
import { openDatabase } from "../server/db.ts";
import { exampleItems } from "../shared/domain.ts";

async function startApi(t: TestContext) {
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
  return base;
}

function api(base: string, path: string, token?: string, body?: unknown) {
  return fetch(base + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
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

test("auth endpoints: validation errors, profile, logout and health", async (t) => {
  const base = await startApi(t);
  assert.deepEqual(await (await fetch(base + "/health")).json(), {
    status: "ok",
    service: "cotify-api",
  });
  assert.equal(
    (
      await api(base, "/auth/register", undefined, {
        name: "Sergio",
        email: "no-es-un-correo",
        password: "Segura123!",
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await api(base, "/auth/register", undefined, {
        name: "Sergio",
        email: "sergio@test.sv",
        password: "corta",
      })
    ).status,
    400,
  );
  const badJson = await fetch(base + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad",
  });
  assert.equal(badJson.status, 400);
  assert.equal((await badJson.json()).error, "JSON inválido.");
  const a = await (
    await api(base, "/auth/register", undefined, {
      name: "  Sergio  ",
      email: "Sergio@Test.SV",
      password: "Segura123!",
    })
  ).json();
  const me = await (await api(base, "/auth/me", a.token)).json();
  assert.equal(me.email, "sergio@test.sv");
  assert.equal(me.name, "Sergio");
  assert.deepEqual(await (await api(base, "/dashboard", a.token)).json(), {
    cost: 0,
    profit: 0,
    final: 0,
    growth: null,
  });
  await api(base, "/auth/logout", a.token, {});
  assert.equal((await api(base, "/auth/me", a.token)).status, 401);
});

test("quote lifecycle: independent IDs, emit before PDF, sync limit", async (t) => {
  const base = await startApi(t);
  const reg = await (
    await api(base, "/auth/register", undefined, {
      name: "Sergio",
      email: "sergio@test.sv",
      password: "Segura123!",
    })
  ).json();
  const draft = {
    id: "q-a",
    code: "",
    client: "María",
    title: "Instalación",
    phone: "",
    description: "",
    status: "Borrador",
    items: exampleItems,
    updatedAt: new Date().toISOString(),
    revision: 0,
  };
  const first = await (
    await api(base, "/sync", reg.token, { changes: [draft] })
  ).json();
  assert.equal(first.accepted.length, 1);
  assert.match(first.accepted[0].code, /^COT-/);
  const second = await (
    await api(base, "/sync", reg.token, {
      changes: [{ ...draft, id: "q-b" }],
    })
  ).json();
  assert.notEqual(second.accepted[0].code, first.accepted[0].code);
  const list = await (await api(base, "/quotes", reg.token)).json();
  assert.equal(list.quotes.length, 2);
  // PDF before emitting is rejected.
  assert.equal((await api(base, "/quotes/q-a/pdf", reg.token)).status, 409);
  // Emit and download.
  const emitted = await (
    await api(base, "/sync", reg.token, {
      changes: [{ ...draft, status: "Emitida", revision: 1 }],
    })
  ).json();
  assert.equal(emitted.accepted.length, 1);
  const pdf = await api(base, "/quotes/q-a/pdf", reg.token);
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers.get("content-type"), "application/pdf");
  // Over 100 changes in a single request is rejected.
  const many = Array.from({ length: 101 }, (_, i) => ({
    ...draft,
    id: `bulk-${i}`,
  }));
  assert.equal(
    (await api(base, "/sync", reg.token, { changes: many })).status,
    400,
  );
});

test("deleting a quote tombstones it across list, dashboard and PDF", async (t) => {
  const base = await startApi(t);
  const a = await (
    await api(base, "/auth/register", undefined, {
      name: "Sergio",
      email: "del@test.sv",
      password: "Segura123!",
    })
  ).json();
  const quote = {
    id: "del-1",
    code: "",
    client: "Cliente",
    title: "A eliminar",
    phone: "",
    description: "",
    status: "Emitida",
    items: exampleItems,
    updatedAt: new Date().toISOString(),
    revision: 0,
  };
  const created = await (
    await api(base, "/sync", a.token, { changes: [quote] })
  ).json();
  assert.equal(created.accepted.length, 1);
  assert.equal(created.accepted[0].revision, 1);
  // Borrado por tombstone.
  const del = await (
    await api(base, "/sync", a.token, {
      changes: [{ ...created.accepted[0], deleted: true }],
    })
  ).json();
  assert.equal(del.accepted.length, 1);
  assert.equal(del.accepted[0].deleted, true);
  // Ya no aparece en listado ni dashboard.
  const list = await (await api(base, "/quotes", a.token)).json();
  assert.equal(list.quotes.length, 0);
  const dash = await (await api(base, "/dashboard", a.token)).json();
  assert.equal(dash.final, 0);
  // El PDF de una cotización eliminada devuelve 404.
  assert.equal((await api(base, "/quotes/del-1/pdf", a.token)).status, 404);
});
