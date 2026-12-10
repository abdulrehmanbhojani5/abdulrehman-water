import mongoose from "mongoose";
import { Inventory } from "@/models/Inventory";
import { InventoryTransaction } from "@/models/InventoryTransaction";
import { writeAuditLog } from "@/services/audit.service";

export async function ensureInventory(
  businessId: string | mongoose.Types.ObjectId,
  session?: mongoose.ClientSession
) {
  let inv = await Inventory.findOne({ businessId }).session(session ?? null);
  if (!inv) {
    const docs = await Inventory.create(
      [
        {
          businessId,
          totalCansOwned: 0,
          filledCansAvailable: 0,
          emptyCansAvailable: 0,
          cansWithCustomers: 0,
          damagedCans: 0,
          lostCans: 0,
        },
      ],
      session ? { session } : undefined
    );
    inv = Array.isArray(docs) ? docs[0] : docs;
  }
  return inv;
}

export async function applyDeliveryInventory(params: {
  businessId: string | mongoose.Types.ObjectId;
  customerId: string | mongoose.Types.ObjectId;
  deliveryId: mongoose.Types.ObjectId;
  filledCansDelivered: number;
  emptyCansReturned: number;
  transactionDate: Date;
  createdBy?: string | mongoose.Types.ObjectId;
  session: mongoose.ClientSession;
}) {
  const inv = await ensureInventory(params.businessId, params.session);

  if (inv.filledCansAvailable < params.filledCansDelivered) {
    throw new Error(
      `Insufficient filled cans. Available: ${inv.filledCansAvailable}, requested: ${params.filledCansDelivered}`
    );
  }

  inv.filledCansAvailable -= params.filledCansDelivered;
  inv.emptyCansAvailable += params.emptyCansReturned;
  inv.cansWithCustomers +=
    params.filledCansDelivered - params.emptyCansReturned;

  if (inv.cansWithCustomers < 0) {
    throw new Error("Cans with customers cannot go negative");
  }

  await inv.save({ session: params.session });

  await InventoryTransaction.create(
    [
      {
        businessId: params.businessId,
        customerId: params.customerId,
        transactionType: "delivery",
        filledCans: -params.filledCansDelivered,
        emptyCans: params.emptyCansReturned,
        quantity: params.filledCansDelivered,
        referenceId: params.deliveryId,
        reason: "Customer delivery",
        transactionDate: params.transactionDate,
        createdBy: params.createdBy,
      },
    ],
    { session: params.session }
  );
}

export async function adjustInventory(params: {
  businessId: string;
  userId: string;
  transactionType: "purchase" | "damage" | "loss" | "adjustment" | "recovery";
  filledCans: number;
  emptyCans: number;
  reason: string;
  transactionDate: Date;
}) {
  await mongoose.connection; // ensure connected via connectDB caller
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const inv = await ensureInventory(params.businessId, session);

    switch (params.transactionType) {
      case "purchase": {
        const total = params.filledCans + params.emptyCans;
        inv.totalCansOwned += total;
        inv.filledCansAvailable += params.filledCans;
        inv.emptyCansAvailable += params.emptyCans;
        break;
      }
      case "damage": {
        const useFilled = Math.min(params.filledCans, inv.filledCansAvailable);
        const useEmpty = Math.min(params.emptyCans, inv.emptyCansAvailable);
        inv.filledCansAvailable -= useFilled;
        inv.emptyCansAvailable -= useEmpty;
        inv.damagedCans += useFilled + useEmpty;
        inv.totalCansOwned -= useFilled + useEmpty;
        break;
      }
      case "loss": {
        const useFilled = Math.min(params.filledCans, inv.filledCansAvailable);
        const useEmpty = Math.min(params.emptyCans, inv.emptyCansAvailable);
        inv.filledCansAvailable -= useFilled;
        inv.emptyCansAvailable -= useEmpty;
        inv.lostCans += useFilled + useEmpty;
        inv.totalCansOwned -= useFilled + useEmpty;
        break;
      }
      case "recovery": {
        inv.filledCansAvailable += params.filledCans;
        inv.emptyCansAvailable += params.emptyCans;
        inv.totalCansOwned += params.filledCans + params.emptyCans;
        break;
      }
      case "adjustment": {
        inv.filledCansAvailable = Math.max(
          0,
          inv.filledCansAvailable + params.filledCans
        );
        inv.emptyCansAvailable = Math.max(
          0,
          inv.emptyCansAvailable + params.emptyCans
        );
        inv.totalCansOwned = Math.max(
          0,
          inv.totalCansOwned + params.filledCans + params.emptyCans
        );
        break;
      }
    }

    await inv.save({ session });

    const [tx] = await InventoryTransaction.create(
      [
        {
          businessId: params.businessId,
          transactionType: params.transactionType,
          filledCans: params.filledCans,
          emptyCans: params.emptyCans,
          quantity: Math.abs(params.filledCans) + Math.abs(params.emptyCans),
          reason: params.reason,
          transactionDate: params.transactionDate,
          createdBy: params.userId,
        },
      ],
      { session }
    );

    await writeAuditLog({
      businessId: params.businessId,
      userId: params.userId,
      action: `inventory.${params.transactionType}`,
      entityType: "InventoryTransaction",
      entityId: tx._id,
      details: {
        filledCans: params.filledCans,
        emptyCans: params.emptyCans,
        reason: params.reason,
      },
      session,
    });

    await session.commitTransaction();
    return { inventory: inv, transaction: tx };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function getInventory(businessId: string) {
  return ensureInventory(businessId);
}

export async function listInventoryTransactions(
  businessId: string,
  limit = 50
) {
  return InventoryTransaction.find({ businessId })
    .sort({ transactionDate: -1, createdAt: -1 })
    .limit(limit)
    .populate("customerId", "name phone")
    .lean();
}
