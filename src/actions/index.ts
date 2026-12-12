"use server";

import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { requireSession, signIn, signOut } from "@/lib/auth";
import {
  loginSchema,
  customerSchema,
  deliverySchema,
  paymentSchema,
  expenseSchema,
  inventoryAdjustSchema,
  settingsSchema,
} from "@/validations";
import {
  createCustomer,
  updateCustomer,
  listCustomers,
  getCustomer,
} from "@/services/customer.service";
import { createDelivery, listDeliveries } from "@/services/delivery.service";
import { createPayment, listPayments } from "@/services/payment.service";
import { createExpense, listExpenses } from "@/services/expense.service";
import {
  adjustInventory,
  getInventory,
  listInventoryTransactions,
} from "@/services/inventory.service";
import {
  getDashboardStats,
  getRevenueChartData,
} from "@/services/dashboard.service";
import {
  getCustomerLedger,
  reconcileCustomerLedger,
} from "@/services/ledger.service";
import { getSettings, updateSettings } from "@/services/settings.service";
import { connectDB } from "@/lib/mongodb";
import { decimalToString } from "@/lib/money";

export type ActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

function fail(error: unknown): ActionResult {
  const message =
    error instanceof Error ? error.message : "Kuch galat ho gaya — dubara try karein";
  return { success: false, error: message };
}

export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: "Email ya password galat hai" };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

export async function createCustomerAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = customerSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await createCustomer(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    revalidatePath("/customers");
    revalidatePath("/dashboard");
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function updateCustomerAction(
  customerId: string,
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = customerSchema.partial().safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await updateCustomer(
      session.user.businessId,
      session.user.id,
      customerId,
      parsed.data
    );
    revalidatePath("/customers");
    revalidatePath(`/customers/${customerId}`);
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function createDeliveryAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = deliverySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await createDelivery(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    revalidatePath("/deliveries");
    revalidatePath("/dashboard");
    revalidatePath("/inventory");
    revalidatePath(`/customers/${parsed.data.customerId}`);
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function createPaymentAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = paymentSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await createPayment(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    revalidatePath("/payments");
    revalidatePath("/dashboard");
    revalidatePath(`/customers/${parsed.data.customerId}`);
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function createExpenseAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = expenseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await createExpense(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    revalidatePath("/expenses");
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function adjustInventoryAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = inventoryAdjustSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    await connectDB();
    const data = await adjustInventory({
      businessId: session.user.businessId,
      userId: session.user.id,
      transactionType: parsed.data.transactionType,
      filledCans: parsed.data.filledCans,
      emptyCans: parsed.data.emptyCans,
      reason: parsed.data.reason ?? "",
      transactionDate: new Date(parsed.data.transactionDate),
    });
    revalidatePath("/inventory");
    revalidatePath("/dashboard");
    return {
      success: true,
      data: {
        inventory: {
          ...data.inventory.toObject(),
          _id: String(data.inventory._id),
          businessId: String(data.inventory.businessId),
        },
      },
    };
  } catch (error) {
    return fail(error);
  }
}

export async function updateSettingsAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSession();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Maloomat theek nahi — dubara check karein" };
    }
    const data = await updateSettings(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    revalidatePath("/settings");
    return { success: true, data };
  } catch (error) {
    return fail(error);
  }
}

export async function fetchDashboardData() {
  const session = await requireSession();
  const [stats, chart] = await Promise.all([
    getDashboardStats(session.user.businessId),
    getRevenueChartData(session.user.businessId),
  ]);
  return { stats, chart };
}

export async function fetchCustomers(search?: string) {
  const session = await requireSession();
  return listCustomers(session.user.businessId, { search });
}

export async function fetchCustomerDetail(customerId: string) {
  const session = await requireSession();
  const [customer, ledger, reconcile] = await Promise.all([
    getCustomer(session.user.businessId, customerId),
    getCustomerLedger(session.user.businessId, customerId),
    reconcileCustomerLedger(session.user.businessId, customerId),
  ]);
  return {
    customer,
    ledger: ledger.map((e) => ({
      ...e,
      _id: String(e._id),
      businessId: String(e.businessId),
      customerId: String(e.customerId),
      debit: decimalToString(e.debit),
      credit: decimalToString(e.credit),
      balance: decimalToString(e.balance),
    })),
    reconcile,
  };
}

export async function fetchDeliveries() {
  const session = await requireSession();
  return listDeliveries(session.user.businessId);
}

export async function fetchPayments() {
  const session = await requireSession();
  return listPayments(session.user.businessId);
}

export async function fetchExpenses() {
  const session = await requireSession();
  return listExpenses(session.user.businessId);
}

export async function fetchInventoryPage() {
  const session = await requireSession();
  await connectDB();
  const [inventory, transactions] = await Promise.all([
    getInventory(session.user.businessId),
    listInventoryTransactions(session.user.businessId),
  ]);
  return {
    inventory: {
      ...inventory.toObject(),
      _id: String(inventory._id),
      businessId: String(inventory.businessId),
    },
    transactions: transactions.map((t) => ({
      ...t,
      _id: String(t._id),
      businessId: String(t.businessId),
      customerId: t.customerId
        ? typeof t.customerId === "object" && t.customerId !== null && "_id" in t.customerId
          ? {
              _id: String((t.customerId as { _id: unknown })._id),
              name: (t.customerId as { name?: string }).name,
              phone: (t.customerId as { phone?: string }).phone,
            }
          : String(t.customerId)
        : null,
    })),
  };
}

export async function fetchSettings() {
  const session = await requireSession();
  return getSettings(session.user.businessId);
}
