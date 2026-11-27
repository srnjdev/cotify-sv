import { test } from "node:test";
import assert from "node:assert/strict";
import { exampleItems, totals, type Quote } from "../shared/domain.ts";
import { mergeSync } from "../shared/sync.ts";
const quote: Quote = {
  id: "one",
  code: "",
  client: "María",
  title: "Trabajo",
  phone: "",
  description: "",
  status: "Borrador",
  items: exampleItems,
  updatedAt: new Date().toISOString(),
  revision: 0,
  synced: false,
};
test("Figma example totals are exact integer cents", () =>
  assert.deepEqual(totals(exampleItems), {
    cost: 4900,
    sale: 6900,
    work: 12000,
    laborCost: 0,
    materialProfit: 2000,
    profit: 14000,
    final: 18900,
  }));
test("fractional quantity rounds extended line once", () => {
  const t = totals([
    { ...exampleItems[0], quantity: 0.3, costCents: 11, saleCents: 33 },
  ]);
  assert.equal(t.cost, 3);
  assert.equal(t.final, 10);
  assert.equal(t.profit, 7);
});
test("labor acquisition cost is subtracted from profit", () =>
  assert.equal(totals([{ ...exampleItems[2], costCents: 4000 }]).profit, 8000));
test("sync retains edits made while request was in flight", () => {
  const remote = { ...quote, revision: 1, synced: true };
  const current = { ...quote, title: "Editado durante sync" };
  const merged = mergeSync([current], [quote], [remote], [], () => "copy");
  assert.equal(merged[0].title, current.title);
  assert.equal(merged[0].revision, 1);
  assert.equal(merged[0].synced, false);
});
test("conflicts preserve remote and create a distinct local draft", () => {
  const remote = {
    ...quote,
    title: "Otro dispositivo",
    revision: 2,
    synced: true,
  };
  const merged = mergeSync([quote], [quote], [remote], [remote], () => "copy");
  assert.equal(merged.length, 2);
  assert.equal(merged.find((q) => q.id === "one")?.title, remote.title);
  assert.equal(merged.find((q) => q.id === "copy")?.revision, 0);
  assert.equal(merged.find((q) => q.id === "copy")?.synced, false);
});

test("canonical quote comparison ignores object key insertion order", async () => {
  const { quoteContent } = await import("../shared/domain.ts");
  const reordered = {
    saleCents: 175,
    costCents: 125,
    unit: "m",
    quantity: 20,
    kind: "material" as const,
    name: "Cable THHN #12",
    id: "cable",
  };
  assert.equal(
    quoteContent({ ...quote, items: [exampleItems[0]] }),
    quoteContent({ ...quote, items: [reordered] }),
  );
});

test("decimal quantities round half a cent consistently in all financial totals", async () => {
  const { lineTotal, normalizeQuote, itemFinancials } =
    await import("../shared/domain.ts");
  assert.equal(lineTotal(25, 0.58), 15);
  assert.equal(lineTotal(1000000000, 0.0000001), 100);
  const item = {
    ...exampleItems[0],
    quantity: 0.58,
    costCents: 25,
    saleCents: 50,
  };
  assert.deepEqual(itemFinancials(item), {
    cost: 15,
    sale: 29,
    profit: 14,
    percent: 100,
  });
  const normalized = normalizeQuote({
    ...quote,
    client: " María ",
    title: " Trabajo ",
    items: [{ ...item, name: " Cable ", unit: " m " }],
  });
  assert.equal(normalized.client, "María");
  assert.equal(normalized.items[0].name, "Cable");
});

test("edits made during a pull retain their base revision to detect remote conflicts", () => {
  const remote = {
    ...quote,
    title: "Cambio remoto",
    revision: 3,
    synced: true,
  };
  const local = {
    ...quote,
    title: "Edición mientras descargaba",
    revision: 1,
    synced: false,
  };
  const result = mergeSync([local], [], [remote], [], () => "copy");
  assert.equal(result[0].title, local.title);
  assert.equal(result[0].revision, 1);
  assert.equal(result[0].synced, false);
});
