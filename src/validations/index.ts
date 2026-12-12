import { z } from "zod";

export const moneySchema = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(v), "Rakam theek format mein likhein");

export const loginSchema = z.object({
  email: z.string().email("Sahi email likhein"),
  password: z.string().min(6, "Password kam az kam 6 characters hon"),
});

export const registerSchema = z.object({
  businessName: z.string().min(2, "Business ka naam zaroori hai"),
  name: z.string().min(2, "Aap ka naam zaroori hai"),
  email: z.string().email("Sahi email likhein"),
  password: z.string().min(8, "Password kam az kam 8 characters hon"),
  phone: z.string().optional(),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Naam zaroori hai"),
  phone: z.string().min(7, "Phone number zaroori hai"),
  address: z.string().optional().default(""),
  area: z.string().optional().default(""),
  customerType: z
    .enum(["regular", "wholesale", "retail", "corporate"])
    .default("regular"),
  sellingPricePerCan: moneySchema,
  openingBalance: moneySchema.optional().default("0"),
  openingCanBalance: z.coerce.number().int().min(0).default(0),
  status: z.enum(["active", "inactive", "blocked"]).default("active"),
  notes: z.string().optional().default(""),
});

export const deliverySchema = z.object({
  customerId: z.string().min(1, "Gahak select karein"),
  deliveryDate: z.string().min(1, "Delivery ki tareekh zaroori hai"),
  filledCansDelivered: z.coerce.number().int().min(1, "Kam az kam 1 can likhein"),
  emptyCansReturned: z.coerce.number().int().min(0).default(0),
  sellingPricePerCan: moneySchema.optional(),
  costPerCan: moneySchema.optional(),
  amountPaid: moneySchema.optional().default("0"),
  notes: z.string().optional().default(""),
});

export const paymentSchema = z.object({
  customerId: z.string().min(1, "Gahak select karein"),
  amount: moneySchema,
  paymentMethod: z
    .enum(["cash", "bank_transfer", "jazzcash", "easypaisa", "card", "other"])
    .default("cash"),
  paymentDate: z.string().min(1, "Wasooli ki tareekh zaroori hai"),
  referenceNumber: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const expenseSchema = z.object({
  title: z.string().min(2, "Title zaroori hai"),
  category: z.enum([
    "fuel",
    "salaries",
    "maintenance",
    "utilities",
    "rent",
    "purchase",
    "transport",
    "other",
  ]),
  amount: moneySchema,
  expenseDate: z.string().min(1, "Tareekh zaroori hai"),
  paymentMethod: z
    .enum(["cash", "bank_transfer", "jazzcash", "easypaisa", "card", "other"])
    .default("cash"),
  notes: z.string().optional().default(""),
});

export const inventoryAdjustSchema = z.object({
  transactionType: z.enum([
    "purchase",
    "damage",
    "loss",
    "adjustment",
    "recovery",
  ]),
  filledCans: z.coerce.number().int().default(0),
  emptyCans: z.coerce.number().int().default(0),
  reason: z.string().optional().default(""),
  transactionDate: z.string().min(1, "Tareekh zaroori hai"),
});

export const settingsSchema = z.object({
  defaultSellingPricePerCan: moneySchema,
  defaultCostPerCan: moneySchema,
  currency: z.string().default("PKR"),
  businessPhone: z.string().optional().default(""),
  businessAddress: z.string().optional().default(""),
  invoicePrefix: z.string().optional().default("WS"),
  lowStockThreshold: z.coerce.number().int().min(0).default(20),
});