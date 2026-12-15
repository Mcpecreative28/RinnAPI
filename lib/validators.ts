import { z } from "zod";

export const createChargeSchema = z.object({
  amount: z.number().int().positive().max(2_000_000_000),
  currency: z.literal("IDR").default("IDR"),
  method: z.enum(["qris", "card", "va", "ewallet"]),
  customer_id: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

export const listChargesSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  starting_after: z.string().optional(),
  status: z.enum(["pending", "succeeded", "failed", "refunded"]).optional(),
});

export const createCustomerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(120).optional(),
  phone: z.string().max(32).optional(),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});
