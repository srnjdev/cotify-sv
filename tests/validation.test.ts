import { test } from "node:test";
import assert from "node:assert/strict";
import {
  credentials,
  registration,
  itemSchema,
  quoteSchema,
} from "../shared/validation.ts";
import { exampleItems } from "../shared/domain.ts";

test("credentials normalize email to lowercase and enforce password length", () => {
  const ok = credentials.safeParse({
    email: "Sergio@Example.COM",
    password: "12345678",
  });
  assert.equal(ok.success, true);
  if (ok.success) assert.equal(ok.data.email, "sergio@example.com");
  assert.equal(
    credentials.safeParse({ email: "sin-arroba", password: "12345678" })
      .success,
    false,
  );
  assert.equal(
    credentials.safeParse({ email: "a@b.co", password: "corta" }).success,
    false,
  );
  assert.equal(
    credentials.safeParse({ email: "a@b.co", password: "x".repeat(8) }).success,
    true,
  );
  assert.equal(
    credentials.safeParse({ email: "a@b.co", password: "x".repeat(129) })
      .success,
    false,
  );
});

test("registration trims the name and rejects empty or oversized names", () => {
  const ok = registration.safeParse({
    name: "  Sergio Ramírez  ",
    email: "a@b.co",
    password: "12345678",
  });
  assert.equal(ok.success, true);
  if (ok.success) assert.equal(ok.data.name, "Sergio Ramírez");
  assert.equal(
    registration.safeParse({ name: "   ", email: "a@b.co", password: "12345678" })
      .success,
    false,
  );
  assert.equal(
    registration.safeParse({
      name: "x".repeat(201),
      email: "a@b.co",
      password: "12345678",
    }).success,
    false,
  );
});

test("item schema enforces numeric bounds and the per-line total limit", () => {
  const base = exampleItems[0];
  assert.equal(itemSchema.safeParse(base).success, true);
  assert.equal(itemSchema.safeParse({ ...base, quantity: 0 }).success, false);
  assert.equal(itemSchema.safeParse({ ...base, quantity: -1 }).success, false);
  assert.equal(
    itemSchema.safeParse({ ...base, quantity: 1e6 + 1 }).success,
    false,
  );
  assert.equal(itemSchema.safeParse({ ...base, costCents: -1 }).success, false);
  assert.equal(itemSchema.safeParse({ ...base, costCents: 1.5 }).success, false);
  assert.equal(
    itemSchema.safeParse({ ...base, saleCents: 1e9 + 1 }).success,
    false,
  );
  assert.equal(itemSchema.safeParse({ ...base, kind: "otro" }).success, false);
  // Individually valid fields can still exceed the 1e12 line total.
  assert.equal(
    itemSchema.safeParse({ ...base, quantity: 1e6, saleCents: 1e9 }).success,
    false,
  );
  // Exactly at the limit is accepted.
  assert.equal(
    itemSchema.safeParse({ ...base, quantity: 1e4, saleCents: 1e8 }).success,
    true,
  );
});

const quote = {
  id: "q1",
  code: "",
  client: "María",
  title: "Trabajo",
  phone: "",
  description: "",
  status: "Borrador",
  items: exampleItems,
  updatedAt: "2026-11-27T18:00:00.000Z",
  revision: 0,
};

test("quote schema requires items before emitting and validates fields", () => {
  assert.equal(quoteSchema.safeParse(quote).success, true);
  assert.equal(
    quoteSchema.safeParse({ ...quote, status: "Emitida", items: [] }).success,
    false,
  );
  assert.equal(quoteSchema.safeParse({ ...quote, status: "Rara" }).success, false);
  assert.equal(quoteSchema.safeParse({ ...quote, revision: -1 }).success, false);
  assert.equal(
    quoteSchema.safeParse({ ...quote, updatedAt: "ayer" }).success,
    false,
  );
  assert.equal(
    quoteSchema.safeParse({ ...quote, phone: "x".repeat(41) }).success,
    false,
  );
});
