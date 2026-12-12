import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Payment } from "@/models/Payment";
import { Customer } from "@/models/Customer";
import {
  toDecimal128,
  decimalToString,
  compareMoney,
} from "@/lib/money";
import { appendLedgerEntry } from "@/services/ledger.service";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { paymentSchema } from "@/validations";

type PaymentInput = z.infer<typeof paymentSchema>;

function serializePayment(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: String(doc._id),
    businessId: String(doc.businessId),
    customerId:
      typeof doc.customerId === "object" &&
      doc.customerId !== null &&
      "_id" in (doc.customerId as object)
        ? {
            ...(doc.customerId as object),
            _id: String((doc.customerId as { _id: unknown })._id),
          }
        : String(doc.customerId),
    amount: decimalToString(doc.amount as never),
  };
}

export async function listPayments(
  businessId: string,
  opts?: { customerId?: string; limit?: number }
) {
  await connectDB();
  const filter: Record<string, unknown> = { businessId };
  if (opts?.customerId) filter.customerId = opts.customerId;

  const payments = await Payment.find(filter)
    .sort({ paymentDate: -1, createdAt: -1 })
    .limit(opts?.limit ?? 100)
    .populate("customerId", "name phone")
    .lean();

  return payments.map((p) => serializePayment(p as never));
}

/**
 * Record a customer payment.
 * - Reduces outstanding balance (credit on ledger)
 * - If payment exceeds outstanding, remaining becomes customer credit (advance)
 * Never used as sales revenue.
 */
export async function createPayment(
  businessId: string,
  userId: string,
  input: PaymentInput
) {
  await connectDB();

  if (compareMoney(input.amount, "0") <= 0) {
    throw new Error("Wasooli ki amount zero se zyada honi chahiye");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const customer = await Customer.findOne({
      _id: input.customerId,
      businessId,
    }).session(session);

    if (!customer) throw new Error("Customer not found");

    const amount = toDecimal128(input.amount);
    const paymentDate = new Date(input.paymentDate);

    const [payment] = await Payment.create(
      [
        {
          businessId,
          customerId: customer._id,
          amount,
          paymentMethod: input.paymentMethod,
          paymentDate,
          referenceNumber: input.referenceNumber,
          notes: input.notes,
          createdBy: userId,
        },
      ],
      { session }
    );

    await appendLedgerEntry({
      businessId,
      customerId: customer._id,
      entryType: "payment",
      referenceId: payment._id,
      referenceModel: "Payment",
      description: `Payment via ${input.paymentMethod}${
        input.referenceNumber ? ` (${input.referenceNumber})` : ""
      }`,
      credit: amount,
      entryDate: paymentDate,
      createdBy: userId,
      session,
    });

    await writeAuditLog({
      businessId,
      userId,
      action: "payment.create",
      entityType: "Payment",
      entityId: payment._id,
      details: {
        customerId: customer._id.toString(),
        amount: decimalToString(amount),
        method: input.paymentMethod,
      },
      session,
    });

    await session.commitTransaction();
    return serializePayment(payment.toObject() as never);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
