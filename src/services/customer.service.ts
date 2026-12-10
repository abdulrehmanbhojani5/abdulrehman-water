import mongoose from "mongoose";
import { Customer } from "@/models/Customer";
import { connectDB } from "@/lib/mongodb";
import {
  toDecimal128,
  decimalToString,
  compareMoney,
  subtractMoney,
} from "@/lib/money";
import { appendLedgerEntry, getCustomerBalance } from "@/services/ledger.service";
import { ensureInventory } from "@/services/inventory.service";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { customerSchema } from "@/validations";

type CustomerInput = z.infer<typeof customerSchema>;

function serializeCustomer(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: String(doc._id),
    businessId: String(doc.businessId),
    sellingPricePerCan: decimalToString(doc.sellingPricePerCan as never),
    openingBalance: decimalToString(doc.openingBalance as never),
  };
}

export async function listCustomers(
  businessId: string,
  opts?: { search?: string; status?: string; area?: string }
) {
  await connectDB();
  const filter: Record<string, unknown> = { businessId };
  if (opts?.status) filter.status = opts.status;
  if (opts?.area) filter.area = opts.area;
  if (opts?.search) {
    filter.$or = [
      { name: { $regex: opts.search, $options: "i" } },
      { phone: { $regex: opts.search, $options: "i" } },
      { area: { $regex: opts.search, $options: "i" } },
    ];
  }

  const customers = await Customer.find(filter).sort({ name: 1 }).lean();
  return customers.map((c) => serializeCustomer(c as never));
}

export async function getCustomer(businessId: string, customerId: string) {
  await connectDB();
  const customer = await Customer.findOne({
    _id: customerId,
    businessId,
  }).lean();
  if (!customer) return null;

  const balance = await getCustomerBalance(businessId, customerId);
  return {
    ...serializeCustomer(customer as never),
    currentBalance: balance.balance,
    currentCanBalance: balance.canBalance,
  };
}

export async function createCustomer(
  businessId: string,
  userId: string,
  input: CustomerInput
) {
  await connectDB();
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [customer] = await Customer.create(
      [
        {
          businessId,
          name: input.name,
          phone: input.phone,
          address: input.address,
          area: input.area,
          customerType: input.customerType,
          sellingPricePerCan: toDecimal128(input.sellingPricePerCan),
          openingBalance: toDecimal128(input.openingBalance ?? "0"),
          openingCanBalance: input.openingCanBalance ?? 0,
          status: input.status,
          notes: input.notes,
        },
      ],
      { session }
    );

    const opening = input.openingBalance ?? "0";
    const openingCans = input.openingCanBalance ?? 0;

    if (compareMoney(opening, "0") !== 0 || openingCans !== 0) {
      const cmp = compareMoney(opening, "0");
      await appendLedgerEntry({
        businessId,
        customerId: customer._id,
        entryType: "opening",
        referenceId: customer._id,
        referenceModel: "Customer",
        description: "Opening balance",
        debit: cmp >= 0 ? opening : "0",
        credit: cmp < 0 ? subtractMoney("0", opening) : "0",
        canDelta: openingCans,
        entryDate: new Date(),
        createdBy: userId,
        session,
      });

      if (openingCans > 0) {
        const inv = await ensureInventory(businessId, session);
        inv.cansWithCustomers += openingCans;
        await inv.save({ session });
      }
    }

    await writeAuditLog({
      businessId,
      userId,
      action: "customer.create",
      entityType: "Customer",
      entityId: customer._id,
      details: { name: input.name, phone: input.phone },
      session,
    });

    await session.commitTransaction();
    return serializeCustomer(customer.toObject() as never);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

export async function updateCustomer(
  businessId: string,
  userId: string,
  customerId: string,
  input: Partial<CustomerInput>
) {
  await connectDB();

  const update: Record<string, unknown> = {};
  if (input.name !== undefined) update.name = input.name;
  if (input.phone !== undefined) update.phone = input.phone;
  if (input.address !== undefined) update.address = input.address;
  if (input.area !== undefined) update.area = input.area;
  if (input.customerType !== undefined) update.customerType = input.customerType;
  if (input.sellingPricePerCan !== undefined) {
    update.sellingPricePerCan = toDecimal128(input.sellingPricePerCan);
  }
  if (input.status !== undefined) update.status = input.status;
  if (input.notes !== undefined) update.notes = input.notes;

  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, businessId },
    { $set: update },
    { new: true }
  ).lean();

  if (!customer) throw new Error("Customer not found");

  await writeAuditLog({
    businessId,
    userId,
    action: "customer.update",
    entityType: "Customer",
    entityId: customerId,
    details: update,
  });

  return serializeCustomer(customer as never);
}
