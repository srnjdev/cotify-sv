import { z } from "zod";
const text = z.string().trim().min(1).max(200);
export const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
});
export const registration = credentials.extend({ name: text });
export const itemSchema = z
  .object({
    id: text,
    name: text,
    kind: z.enum(["material", "labor"]),
    quantity: z.number().finite().positive().max(1e6),
    unit: text,
    costCents: z.number().int().min(0).max(1e9),
    saleCents: z.number().int().min(0).max(1e9),
  })
  .refine((i) => Math.max(i.costCents, i.saleCents) * i.quantity <= 1e12, {
    message: "El importe por ítem supera el límite permitido.",
  });
export const quoteSchema = z
  .object({
    id: text,
    code: z.string().max(60),
    client: text,
    title: text,
    phone: z.string().max(40),
    description: z.string().max(2000),
    status: z.enum(["Borrador", "Emitida", "Pendiente"]),
    items: z.array(itemSchema).max(200),
    updatedAt: z.iso.datetime(),
    revision: z.number().int().min(0),
    deleted: z.boolean().optional(),
  })
  .refine((q) => q.status !== "Emitida" || q.items.length > 0, {
    message: "Agrega al menos un ítem antes de emitir.",
  });
