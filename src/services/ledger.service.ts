import mongoose from "mongoose";
import { CustomerLedger } from "@/models/CustomerLedger";
import {
  addMoney,
  subtractMoney,
  toDecimal128,
  decimalToString,
  type MoneyInput,
} from "@/lib/money";

export async function getCustomerBalance(
  businessId: string,
  customerId: string,
  session?: mongoose.ClientSession
): Promise<{ balance: string; canBalance: number }> {
  const query = CustomerLedger.findOne({ businessId, customerId })
    .sort({ entryDate: -1, createdAt: -1 })
    .session(session ?? null);

  const last = await query.lean();
  if (!last) {
    return { balance: "0.00", canBalance: 0 };
  }

  return {
    balance: decimalToString(last.balance),
    canBalance: last.canBalance ?? 0,
  };
}

export async function appendLedgerEntry(params: {
  businessId: string | mongoose.Types.ObjectId;
  customerId: string | mongoose.Types.ObjectId;
  entryType: "opening" | "delivery" | "payment" | "adjustment" | "credit";
  referenceId?: mongoose.Types.ObjectId;
  referenceModel?: "Delivery" | "Payment" | "Customer" | "Adjustment";
  description: string;
  debit?: MoneyInput;
  credit?: MoneyInput;
  canDelta?: number;
  entryDate: Date;
  createdBy?: string | mongoose.Types.ObjectId;
  session: mongoose.ClientSession;
}) {
  const { balance: prevBalance, canBalance: prevCans } =
    await getCustomerBalance(
      params.businessId.toString(),
      params.customerId.toString(),
      params.session
    );

  const debit = toDecimal128(params.debit ?? "0");
  const credit = toDecimal128(params.credit ?? "0");
  const newBalance = subtractMoney(
    addMoney(prevBalance, debit),
    credit
  );
  const newCanBalance = (prevCans ?? 0) + (params.canDelta ?? 0);

  const [entry] = await CustomerLedger.create(
    [
      {
        businessId: params.businessId,
        customerId: params.customerId,
        entryType: params.entryType,
        referenceId: params.referenceId,
        referenceModel: params.referenceModel,
        description: params.description,
        debit,
        credit,
        balance: newBalance,
        canBalance: newCanBalance,
        entryDate: params.entryDate,
        createdBy: params.createdBy,
      },
    ],
    { session: params.session }
  );

  return entry;
}

export async function getCustomerLedger(
  businessId: string,
  customerId: string,
  limit = 100
) {
  return CustomerLedger.find({ businessId, customerId })
    .sort({ entryDate: -1, createdAt: -1 })
    .limit(limit)
    .lean();
}

/**
 * Reconcile check: sum(debits) - sum(credits) should equal last balance.
 */
export async function reconcileCustomerLedger(
  businessId: string,
  customerId: string
): Promise<{ ok: boolean; computed: string; recorded: string }> {
  const entries = await CustomerLedger.find({ businessId, customerId })
    .sort({ entryDate: 1, createdAt: 1 })
    .lean();

  let running = toDecimal128("0");
  for (const e of entries) {
    running = subtractMoney(addMoney(running, e.debit), e.credit);
  }

  const last = entries[entries.length - 1];
  const recorded = last ? decimalToString(last.balance) : "0.00";
  const computed = decimalToString(running);

  return {
    ok: computed === recorded,
    computed,
    recorded,
  };
}
