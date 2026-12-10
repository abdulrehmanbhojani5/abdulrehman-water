import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";
import { Delivery } from "@/models/Delivery";
import { CustomerLedger } from "@/models/CustomerLedger";
import { getInventory } from "@/services/inventory.service";
import {
  getSalesRevenue,
  getDeliveryCostOfSales,
} from "@/services/delivery.service";
import { getTotalExpenses } from "@/services/expense.service";
import {
  subtractMoney,
  decimalToString,
  toDecimal128,
  compareMoney,
  addMoney,
} from "@/lib/money";
import type { DashboardStats } from "@/types";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export async function getDashboardStats(
  businessId: string
): Promise<DashboardStats> {
  await connectDB();
  const bid = new mongoose.Types.ObjectId(businessId);

  const todayStart = startOfDay();
  const todayEnd = endOfDay();
  const monthStart = startOfMonth();
  const now = new Date();

  const [
    totalCustomers,
    activeCustomers,
    todayDeliveries,
    todayRevenue,
    monthRevenue,
    monthCost,
    monthExpenses,
    inventory,
  ] = await Promise.all([
    Customer.countDocuments({ businessId: bid }),
    Customer.countDocuments({ businessId: bid, status: "active" }),
    Delivery.countDocuments({
      businessId: bid,
      deliveryDate: { $gte: todayStart, $lte: todayEnd },
    }),
    getSalesRevenue(businessId, todayStart, todayEnd),
    getSalesRevenue(businessId, monthStart, now),
    getDeliveryCostOfSales(businessId, monthStart, now),
    getTotalExpenses(businessId, monthStart, now),
    getInventory(businessId),
  ]);

  // Gross profit = sales revenue - cost of cans sold - expenses
  // Never use cash collections alone for profit.
  const grossMargin = subtractMoney(monthRevenue, monthCost);
  const monthProfit = subtractMoney(grossMargin, monthExpenses);

  // Outstanding = sum of positive customer balances (receivables)
  // Credits = sum of absolute negative balances
  const customers = await Customer.find({ businessId: bid })
    .select("_id")
    .lean();

  let outstanding = toDecimal128("0");
  let credits = toDecimal128("0");

  for (const c of customers) {
    const last = await CustomerLedger.findOne({
      businessId: bid,
      customerId: c._id,
    })
      .sort({ entryDate: -1, createdAt: -1 })
      .select("balance")
      .lean();

    if (!last) continue;
    const cmp = compareMoney(last.balance, "0");
    if (cmp > 0) {
      outstanding = addMoney(outstanding, last.balance);
    } else if (cmp < 0) {
      credits = addMoney(credits, subtractMoney("0", last.balance));
    }
  }

  return {
    totalCustomers,
    activeCustomers,
    todayDeliveries,
    todayRevenue,
    monthRevenue,
    monthExpenses,
    monthProfit: decimalToString(monthProfit),
    outstandingReceivables: decimalToString(outstanding),
    customerCredits: decimalToString(credits),
    filledCansAvailable: inventory.filledCansAvailable,
    emptyCansAvailable: inventory.emptyCansAvailable,
    cansWithCustomers: inventory.cansWithCustomers,
  };
}

export async function getRevenueChartData(businessId: string, days = 14) {
  await connectDB();
  const bid = new mongoose.Types.ObjectId(businessId);
  const from = startOfDay(new Date(Date.now() - (days - 1) * 86400000));

  const rows = await Delivery.aggregate([
    {
      $match: {
        businessId: bid,
        deliveryDate: { $gte: from },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$deliveryDate" },
        },
        revenue: { $sum: { $toDouble: { $toString: "$totalAmount" } } },
        deliveries: { $sum: 1 },
        cans: { $sum: "$filledCansDelivered" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((r) => ({
    date: r._id as string,
    revenue: Number((r.revenue as number).toFixed(2)),
    deliveries: r.deliveries as number,
    cans: r.cans as number,
  }));
}
