export type QuoteStatus = "Borrador" | "Emitida" | "Pendiente";
export interface Item {
  id: string;
  name: string;
  kind: "material" | "labor";
  quantity: number;
  unit: string;
  costCents: number;
  saleCents: number;
}
export interface Quote {
  id: string;
  code: string;
  client: string;
  title: string;
  phone: string;
  description: string;
  status: QuoteStatus;
  items: Item[];
  updatedAt: string;
  revision: number;
  synced?: boolean;
  deleted?: boolean;
}
export interface User {
  id: string;
  name: string;
  email: string;
}
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
// Extend integer cents by a decimal quantity without binary floating-point ties.
export function lineTotal(cents: number, quantity: number): number {
  if (
    !Number.isSafeInteger(cents) ||
    !Number.isFinite(quantity) ||
    quantity < 0
  )
    throw new RangeError("Importe o cantidad inválidos.");
  const [coefficient, exponent = "0"] = quantity.toString().split("e");
  const [whole, fraction = ""] = coefficient.split(".");
  const power = Number(exponent) - fraction.length;
  let numerator = BigInt(whole + fraction) * BigInt(Math.abs(cents));
  const denominator = power < 0 ? 10n ** BigInt(-power) : 1n;
  if (power > 0) numerator *= 10n ** BigInt(power);
  const rounded = (numerator * 2n + denominator) / (denominator * 2n);
  const result = Number(rounded) * Math.sign(cents);
  if (!Number.isSafeInteger(result))
    throw new RangeError("Importe fuera de rango.");
  return result;
}
export function itemFinancials(item: Item) {
  const cost = lineTotal(item.costCents, item.quantity),
    sale = lineTotal(item.saleCents, item.quantity);
  return {
    cost,
    sale,
    profit: sale - cost,
    percent: item.costCents
      ? ((item.saleCents - item.costCents) / item.costCents) * 100
      : null,
  };
}
export function normalizeQuote(q: Quote): Quote {
  return {
    ...q,
    client: q.client.trim(),
    title: q.title.trim(),
    phone: q.phone.trim(),
    description: q.description.trim(),
    items: q.items.map((i) => ({
      ...i,
      name: i.name.trim(),
      unit: i.unit.trim(),
    })),
  };
}
export function totals(items: Item[]) {
  const material = items.filter((i) => i.kind === "material");
  const labor = items.filter((i) => i.kind === "labor");
  const sum = (rows: Item[], key: "costCents" | "saleCents") =>
    rows.reduce((s, i) => s + lineTotal(i[key], i.quantity), 0);
  const cost = sum(material, "costCents"),
    sale = sum(material, "saleCents"),
    work = sum(labor, "saleCents"),
    laborCost = sum(labor, "costCents");
  return {
    cost,
    sale,
    work,
    laborCost,
    materialProfit: sale - cost,
    profit: sale + work - cost - laborCost,
    final: sale + work,
  };
}
export const exampleItems: Item[] = [
  {
    id: "cable",
    name: "Cable THHN #12",
    kind: "material",
    quantity: 20,
    unit: "m",
    costCents: 125,
    saleCents: 175,
  },
  {
    id: "breaker",
    name: "Breaker 20A",
    kind: "material",
    quantity: 2,
    unit: "ud",
    costCents: 1200,
    saleCents: 1700,
  },
  {
    id: "labor",
    name: "Mano de obra",
    kind: "labor",
    quantity: 1,
    unit: "servicio",
    costCents: 0,
    saleCents: 12000,
  },
];
export function newQuote(): Quote {
  return {
    id: globalThis.crypto.randomUUID(),
    code: "",
    client: "",
    title: "",
    phone: "",
    description: "",
    status: "Borrador",
    items: [],
    updatedAt: new Date().toISOString(),
    revision: 0,
    synced: false,
  };
}
export function demoQuotes(now = new Date()): Quote[] {
  const specs = [
    ["Instalación eléctrica", "María López", 42500, "Emitida"],
    ["Mantenimiento A/C", "Carlos Rivera", 18000, "Borrador"],
    ["Revisión de tablero", "Ana Martínez", 32500, "Pendiente"],
    ["Reparación de bomba", "José García", 21500, "Emitida"],
  ] as const;
  return specs.map(([title, client, amount, status], i) => ({
    id: `demo-${i}`,
    code: `COT-${now.getFullYear()}-${String(24 + i).padStart(3, "0")}`,
    title,
    client,
    phone: "",
    description: "",
    status,
    items:
      i === 0
        ? [
            ...exampleItems.map((x) => ({ ...x })),
            {
              id: "additional",
              name: "Instalación y puesta en marcha",
              kind: "labor",
              quantity: 1,
              unit: "servicio",
              costCents: 0,
              saleCents: 23600,
            },
          ]
        : [
            {
              id: `service-${i}`,
              name: title,
              kind: "labor",
              quantity: 1,
              unit: "servicio",
              costCents: 0,
              saleCents: amount,
            },
          ],
    updatedAt: now.toISOString(),
    revision: 1,
    synced: true,
  }));
}

/** Canonical comparison survives JSON object key reordering during validation. */
export function quoteContent(
  q: Pick<
    Quote,
    "client" | "title" | "phone" | "description" | "status" | "items"
  >,
) {
  return JSON.stringify([
    q.client,
    q.title,
    q.phone,
    q.description,
    q.status,
    q.items.map((i) => [
      i.id,
      i.name,
      i.kind,
      i.quantity,
      i.unit,
      i.costCents,
      i.saleCents,
    ]),
  ]);
}
