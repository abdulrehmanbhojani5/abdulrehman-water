import {
  Users,
  Truck,
  Banknote,
  TrendingUp,
  Receipt,
  PiggyBank,
  AlertCircle,
  Wallet,
  Package,
} from "lucide-react";
import { fetchDashboardData } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/money";

export default async function DashboardPage() {
  const { stats, chart } = await fetchDashboardData();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of deliveries, revenue, expenses, and inventory."
      />

      <p className="mb-4 rounded-lg border border-[var(--border)] bg-[var(--primary-soft)]/40 px-4 py-3 text-sm text-[var(--muted-foreground)]">
        <span className="font-medium text-[var(--foreground)]">Month profit</span>{" "}
        is calculated as sales revenue minus cost of goods minus operating
        expenses — not cash collections from customers.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          hint={`${stats.activeCustomers} active`}
          icon={Users}
        />
        <StatCard
          title="Today's deliveries"
          value={stats.todayDeliveries}
          icon={Truck}
        />
        <StatCard
          title="Today's revenue"
          value={formatMoney(stats.todayRevenue)}
          icon={Banknote}
          tone="success"
        />
        <StatCard
          title="Month revenue"
          value={formatMoney(stats.monthRevenue)}
          icon={TrendingUp}
        />
        <StatCard
          title="Month expenses"
          value={formatMoney(stats.monthExpenses)}
          icon={Receipt}
          tone="warning"
        />
        <StatCard
          title="Month profit"
          value={formatMoney(stats.monthProfit)}
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          title="Outstanding"
          value={formatMoney(stats.outstandingReceivables)}
          hint="Amount customers owe"
          icon={AlertCircle}
          tone="warning"
        />
        <StatCard
          title="Customer credits"
          value={formatMoney(stats.customerCredits)}
          hint="Advance balances"
          icon={Wallet}
        />
        <StatCard
          title="Inventory (filled)"
          value={stats.filledCansAvailable}
          hint={`${stats.emptyCansAvailable} empty · ${stats.cansWithCustomers} with customers`}
          icon={Package}
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Revenue trend</CardTitle>
          <CardDescription>
            Daily delivery revenue for the current month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RevenueChart data={chart} />
        </CardContent>
      </Card>
    </div>
  );
}