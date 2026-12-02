import { test } from "node:test";
import assert from "node:assert/strict";
import {
  exampleItems,
  totals,
  money,
  lineTotal,
  itemFinancials,
  normalizeQuote,
  type Quote,
} from "../shared/domain.ts";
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

test("lineTotal rejects non-integer cents, negative quantity, and unsafe overflow", () => {
  assert.throws(() => lineTotal(1.5, 1), RangeError);
  assert.throws(() => lineTotal(100, -1), RangeError);
  assert.throws(() => lineTotal(Number.MAX_SAFE_INTEGER, 2), RangeError);
  assert.equal(lineTotal(100, 1e3), 100000);
  assert.equal(lineTotal(-50, 2), -100);
});

test("item financials report a null margin at zero cost and a loss when sale is below cost", () => {
  const service = itemFinancials({ ...exampleItems[2], costCents: 0 });
  assert.equal(service.percent, null);
  assert.equal(service.profit, service.sale);
  const loss = itemFinancials({
    ...exampleItems[0],
    costCents: 200,
    saleCents: 100,
  });
  assert.equal(loss.profit, -2000);
  assert.equal(loss.percent, -50);
});

test("money formats cents as USD", () => {
  assert.equal(money(18900), "$189.00");
  assert.equal(money(0), "$0.00");
  assert.equal(money(5), "$0.05");
});

test("empty items yield zero totals", () =>
  assert.deepEqual(totals([]), {
    cost: 0,
    sale: 0,
    work: 0,
    laborCost: 0,
    materialProfit: 0,
    profit: 0,
    final: 0,
  }));

test("normalizeQuote trims phone and description as well as names", () => {
  const n = normalizeQuote({
    ...quote,
    phone: " +503 7000 0000 ",
    description: " Nota ",
  });
  assert.equal(n.phone, "+503 7000 0000");
  assert.equal(n.description, "Nota");
});

test("remote-only quotes from another device are preserved as synced", () => {
  const remote = { ...quote, revision: 2, synced: true };
  const merged = mergeSync([], [], [remote], [], () => "copy");
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, "one");
  assert.equal(merged[0].synced, true);
  assert.equal(merged[0].revision, 2);
});

test("a locally synced quote absent remotely is retained", () => {
  const local = { ...quote, synced: true, revision: 1 };
  const merged = mergeSync([local], [], [], [], () => "copy");
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, "one");
  assert.equal(merged[0].synced, true);
});

test("a clean resend matching its snapshot keeps the server copy", () => {
  const remote = { ...quote, revision: 1, synced: true };
  const merged = mergeSync([quote], [quote], [remote], [], () => "copy");
  assert.equal(merged.length, 1);
  assert.equal(merged[0].revision, 1);
  assert.equal(merged[0].synced, true);
});

test("a remote tombstone removes a synced local copy (delete propagates)", () => {
  const remote = { ...quote, deleted: true, revision: 2, synced: true };
  const local = { ...quote, synced: true, revision: 1 };
  const merged = mergeSync([local], [], [remote], [], () => "copy");
  assert.equal(merged.length, 1);
  assert.equal(merged[0].deleted, true);
  assert.equal(merged[0].synced, true);
});

test("a local deletion is retained until the server confirms it", () => {
  const tombstone = { ...quote, deleted: true, synced: false };
  const merged = mergeSync([tombstone], [tombstone], [], [], () => "copy");
  assert.equal(merged.length, 1);
  assert.equal(merged[0].deleted, true);
  assert.equal(merged[0].synced, false);
});

test("a deletion is confirmed when the server returns the tombstone", () => {
  const localTombstone = { ...quote, deleted: true, synced: false };
  const remoteTombstone = { ...quote, deleted: true, revision: 2, synced: true };
  const merged = mergeSync(
    [localTombstone],
    [localTombstone],
    [remoteTombstone],
    [],
    () => "copy",
  );
  assert.equal(merged.length, 1);
  assert.equal(merged[0].deleted, true);
  assert.equal(merged[0].synced, true);
  assert.equal(merged[0].revision, 2);
});
