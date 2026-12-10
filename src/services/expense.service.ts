import { connectDB } from "@/lib/mongodb";
import { Expense } from "@/models/Expense";
import { toDecimal128, decimalToString, addMoney } from "@/lib/money";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { expenseSchema } from "@/validations";
import mongoose from "mongoose";

type ExpenseInput = z.infer<typeof expenseSchema>;

function serializeExpense(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: String(doc._id),
    businessId: String(doc.businessId),
    amount: decimalToString(doc.amount as never),
  };
}

export async function listExpenses(
  businessId: string,
  opts?: { from?: string; to?: string; category?: string; limit?: number }
) {
  await connectDB();
  const filter: Record<string, unknown> = { businessId };
  if (opts?.category) filter.category = opts.category;
  if (opts?.from || opts?.to) {
    filter.expenseDate = {};
    if (opts.from) {
      (filter.expenseDate as Record<string, Date>).$gte = new Date(opts.from);
    }
    if (opts.to) {
      (filter.expenseDate as Record<string, Date>).$lte = new Date(opts.to);
    }
  }

  const expenses = await Expense.find(filter)
    .sort({ expenseDate: -1, createdAt: -1 })
    .limit(opts?.limit ?? 100)
    .lean();

  return expenses.map((e) => serializeExpense(e as never));
}

export async function createExpense(
  businessId: string,
  userId: string,
  input: ExpenseInput
) {
  await connectDB();

  const expense = await Expense.create({
    businessId,
    title: input.title,
    category: input.category,
    amount: toDecimal128(input.amount),
    expenseDate: new Date(input.expenseDate),
    paymentMethod: input.paymentMethod,
    notes: input.notes,
    createdBy: userId,
  });

  await writeAuditLog({
    businessId,
    userId,
    action: "expense.create",
    entityType: "Expense",
    entityId: expense._id,
    details: {
      title: input.title,
      amount: decimalToString(input.amount),
      category: input.category,
    },
  });

  return serializeExpense(expense.toObject() as never);
}

export async function getTotalExpenses(
  businessId: string,
  from: Date,
  to: Date
): Promise<string> {
  await connectDB();
  const expenses = await Expense.find({
    businessId: new mongoose.Types.ObjectId(businessId),
    expenseDate: { $gte: from, $lte: to },
  })
    .select("amount")
    .lean();

  let total = toDecimal128("0");
  for (const e of expenses) {
    total = addMoney(total, e.amount);
  }
  return decimalToString(total);
}
