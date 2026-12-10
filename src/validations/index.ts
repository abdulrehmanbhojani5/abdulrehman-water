import { z } from "zod";

export const moneySchema = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(v), "Invalid money amount");

export const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Valid email required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(7, "Phone is required"),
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
  customerId: z.string().min(1, "Customer is required"),
  deliveryDate: z.string().min(1, "Delivery date is required"),
  filledCansDelivered: z.coerce.number().int().min(1, "At least 1 can required"),
  emptyCansReturned: z.coerce.number().int().min(0).default(0),
  sellingPricePerCan: moneySchema.optional(),
  costPerCan: moneySchema.optional(),
  amountPaid: moneySchema.optional().default("0"),
  notes: z.string().optional().default(""),
});

export const paymentSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  amount: moneySchema,
  paymentMethod: z
    .enum(["cash", "bank_transfer", "jazzcash", "easypaisa", "card", "other"])
    .default("cash"),
  paymentDate: z.string().min(1, "Payment date is required"),
  referenceNumber: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const expenseSchema = z.object({
  title: z.string().min(2, "Title is required"),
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
  expenseDate: z.string().min(1, "Date is required"),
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
  transactionDate: z.string().min(1),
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
