export type UserRole = "admin" | "manager" | "staff";

export type CustomerType = "regular" | "wholesale" | "retail" | "corporate";

export type CustomerStatus = "active" | "inactive" | "blocked";

export type PaymentStatus = "paid" | "partial" | "unpaid" | "overpaid";

export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "jazzcash"
  | "easypaisa"
  | "card"
  | "other";

export type ExpenseCategory =
  | "fuel"
  | "salaries"
  | "maintenance"
  | "utilities"
  | "rent"
  | "purchase"
  | "transport"
  | "other";

export type InventoryTransactionType =
  | "purchase"
  | "delivery"
  | "return"
  | "damage"
  | "loss"
  | "adjustment"
  | "recovery";

export type LedgerEntryType =
  | "opening"
  | "delivery"
  | "payment"
  | "adjustment"
  | "credit";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId: string;
}

export interface DashboardStats {
  totalCustomers: number;
  activeCustomers: number;
  todayDeliveries: number;
  todayRevenue: string;
  monthRevenue: string;
  monthExpenses: string;
  monthProfit: string;
  outstandingReceivables: string;
  customerCredits: string;
  filledCansAvailable: number;
  emptyCansAvailable: number;
  cansWithCustomers: number;
}

export interface SerializedCustomer {
  _id: string;
  businessId: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  customerType: CustomerType;
  sellingPricePerCan: string;
  openingBalance: string;
  openingCanBalance: number;
  status: CustomerStatus;
  notes: string;
}

export interface SerializedCustomerDetail extends SerializedCustomer {
  currentBalance: string;
  currentCanBalance: number;
}

export interface SerializedLedgerEntry {
  _id: string;
  businessId: string;
  customerId: string;
  entryType: LedgerEntryType;
  description: string;
  debit: string;
  credit: string;
  balance: string;
  canBalance?: number;
  entryDate: string | Date;
}

export type PopulatedCustomerRef = {
  _id: string;
  name?: string;
  phone?: string;
  area?: string;
};

export interface SerializedDelivery {
  _id: string;
  businessId: string;
  customerId: string | PopulatedCustomerRef;
  deliveryDate: string | Date;
  filledCansDelivered: number;
  emptyCansReturned: number;
  sellingPricePerCan: string;
  costPerCan: string;
  totalAmount: string;
  amountPaid: string;
  remainingAmount: string;
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface SerializedPayment {
  _id: string;
  businessId: string;
  customerId: string | PopulatedCustomerRef;
  amount: string;
  paymentMethod: PaymentMethod;
  paymentDate: string | Date;
  referenceNumber: string;
  notes?: string;
}

export interface SerializedExpense {
  _id: string;
  businessId: string;
  title: string;
  category: ExpenseCategory;
  amount: string;
  expenseDate: string | Date;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface SerializedInventory {
  _id: string;
  businessId: string;
  totalCansOwned: number;
  filledCansAvailable: number;
  emptyCansAvailable: number;
  cansWithCustomers: number;
  damagedCans: number;
  lostCans: number;
}

export interface SerializedInventoryTransaction {
  _id: string;
  businessId: string;
  customerId:
    | string
    | null
    | { _id: string; name?: string; phone?: string };
  transactionType: InventoryTransactionType;
  filledCans: number;
  emptyCans: number;
  reason: string;
  transactionDate: string | Date;
}
