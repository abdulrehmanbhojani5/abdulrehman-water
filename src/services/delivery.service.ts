import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Delivery } from "@/models/Delivery";
import { Customer } from "@/models/Customer";
import { BusinessSettings } from "@/models/BusinessSettings";
import {
  toDecimal128,
  decimalToString,
  multiplyMoney,
  subtractMoney,
  paymentStatusFromAmounts,
} from "@/lib/money";
import { appendLedgerEntry } from "@/services/ledger.service";
import { applyDeliveryInventory } from "@/services/inventory.service";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { deliverySchema } from "@/validations";

type DeliveryInput = z.infer<typeof deliverySchema>;

function serializeDelivery(doc: Record<string, unknown>) {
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
    sellingPricePerCan: decimalToString(doc.sellingPricePerCan as never),
    costPerCan: decimalToString(doc.costPerCan as never),
    totalAmount: decimalToString(doc.totalAmount as never),
    amountPaid: decimalToString(doc.amountPaid as never),
    remainingAmount: decimalToString(doc.remainingAmount as never),
  };
}

export async function listDeliveries(
  businessId: string,
  opts?: { customerId?: string; from?: string; to?: string; limit?: number }
) {
  await connectDB();
  const filter: Record<string, unknown> = { businessId };
  if (opts?.customerId) filter.customerId = opts.customerId;
  if (opts?.from || opts?.to) {
    filter.deliveryDate = {};
    if (opts.from) {
      (filter.deliveryDate as Record<string, Date>).$gte = new Date(opts.from);
    }
    if (opts.to) {
      (filter.deliveryDate as Record<string, Date>).$lte = new Date(opts.to);
    }
  }

  const deliveries = await Delivery.find(filter)
    .sort({ deliveryDate: -1, createdAt: -1 })
    .limit(opts?.limit ?? 100)
    .populate("customerId", "name phone area")
    .lean();

  return deliveries.map((d) => serializeDelivery(d as never));
}

export async function createDelivery(
  businessId: string,
  userId: string,
  input: DeliveryInput
) {
  await connectDB();
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const customer = await Customer.findOne({
      _id: input.customerId,
      businessId,
      status: "active",
    }).session(session);

    if (!customer) {
      throw new Error("Active customer not found");
    }

    const settings = await BusinessSettings.findOne({ businessId }).session(
      session
    );

    const sellingPrice = toDecimal128(
      input.sellingPricePerCan ??
        decimalToString(customer.sellingPricePerCan) ??
        decimalToString(settings?.defaultSellingPricePerCan) ??
        "0"
    );
    const costPerCan = toDecimal128(
      input.costPerCan ??
        decimalToString(settings?.defaultCostPerCan) ??
        "0"
    );

    const totalAmount = multiplyMoney(
      sellingPrice,
      input.filledCansDelivered
    );
    const amountPaid = toDecimal128(input.amountPaid ?? "0");
    const remainingAmount = subtractMoney(totalAmount, amountPaid);
    const paymentStatus = paymentStatusFromAmounts(totalAmount, amountPaid);
    const deliveryDate = new Date(input.deliveryDate);

    const [delivery] = await Delivery.create(
      [
        {
          businessId,
          customerId: customer._id,
          deliveryDate,
          filledCansDelivered: input.filledCansDelivered,
          emptyCansReturned: input.emptyCansReturned,
          sellingPricePerCan: sellingPrice,
          costPerCan,
          totalAmount,
          amountPaid,
          remainingAmount,
          paymentStatus,
          notes: input.notes,
          createdBy: userId,
        },
      ],
      { session }
    );

    // Sales revenue: debit customer ledger by totalAmount
    await appendLedgerEntry({
      businessId,
      customerId: customer._id,
      entryType: "delivery",
      referenceId: delivery._id,
      referenceModel: "Delivery",
      description: `Delivery of ${input.filledCansDelivered} cans`,
      debit: totalAmount,
      canDelta: input.filledCansDelivered - input.emptyCansReturned,
      entryDate: deliveryDate,
      createdBy: userId,
      session,
    });

    // If paid at delivery, credit the payment portion
    if (paymentStatus !== "unpaid") {
      await appendLedgerEntry({
        businessId,
        customerId: customer._id,
        entryType: "payment",
        referenceId: delivery._id,
        referenceModel: "Delivery",
        description: `Payment received with delivery`,
        credit: amountPaid,
        entryDate: deliveryDate,
        createdBy: userId,
        session,
      });
    }

    await applyDeliveryInventory({
      businessId,
      customerId: customer._id,
      deliveryId: delivery._id,
      filledCansDelivered: input.filledCansDelivered,
      emptyCansReturned: input.emptyCansReturned,
      transactionDate: deliveryDate,
      createdBy: userId,
      session,
    });

    await writeAuditLog({
      businessId,
      userId,
      action: "delivery.create",
      entityType: "Delivery",
      entityId: delivery._id,
      details: {
        customerId: customer._id.toString(),
        filledCans: input.filledCansDelivered,
        totalAmount: decimalToString(totalAmount),
      },
      session,
    });

    await session.commitTransaction();
    return serializeDelivery(delivery.toObject() as never);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Revenue from deliveries (sales), NOT from payments collected.
 */
export async function getSalesRevenue(
  businessId: string,
  from: Date,
  to: Date
): Promise<string> {
  await connectDB();
  const result = await Delivery.aggregate([
    {
      $match: {
        businessId: new mongoose.Types.ObjectId(businessId),
        deliveryDate: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: { $toDecimal: "$totalAmount" } },
        cost: {
          $sum: {
            $multiply: [
              { $toDecimal: "$costPerCan" },
              "$filledCansDelivered",
            ],
          },
        },
      },
    },
  ]);

  if (!result[0]) return "0.00";
  return decimalToString(result[0].total);
}

export async function getDeliveryCostOfSales(
  businessId: string,
  from: Date,
  to: Date
): Promise<string> {
  await connectDB();
  const result = await Delivery.aggregate([
    {
      $match: {
        businessId: new mongoose.Types.ObjectId(businessId),
        deliveryDate: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: null,
        cost: {
          $sum: {
            $multiply: [
              { $toDouble: { $toString: "$costPerCan" } },
              "$filledCansDelivered",
            ],
          },
        },
      },
    },
  ]);

  if (!result[0]) return "0.00";
  // Convert via cents-safe path
  const costNum = result[0].cost as number;
  const cents = Math.round(costNum * 100);
  const whole = Math.floor(Math.abs(cents) / 100);
  const frac = String(Math.abs(cents) % 100).padStart(2, "0");
  return `${cents < 0 ? "-" : ""}${whole}.${frac}`;
}
