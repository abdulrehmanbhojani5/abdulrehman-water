import { fetchDashboardData, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import {
  TrendingUp,
  Receipt,
  PiggyBank,
  AlertCircle,
  Wallet,
} from "lucide-react";

export default async function ReportsPage() {
  const [{ stats }, settings] = await Promise.all([
    fetchDashboardData(),
    fetchSettings(),
  ]);
  const currency = settings.currency;

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Month-to-date financial summary for your water supply business."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Month revenue (sales)"
          value={formatMoney(stats.monthRevenue, currency)}
          hint="From deliveries, not payments"
          icon={TrendingUp}
        />
        <StatCard
          title="Month expenses"
          value={formatMoney(stats.monthExpenses, currency)}
          icon={Receipt}
          tone="warning"
        />
        <StatCard
          title="Month profit"
          value={formatMoney(stats.monthProfit, currency)}
          hint="Revenue − COGS − expenses"
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          title="Outstanding receivables"
          value={formatMoney(stats.outstandingReceivables, currency)}
          hint="Customers owe you"
          icon={AlertCircle}
          tone="warning"
        />
        <StatCard
          title="Customer credits"
          value={formatMoney(stats.customerCredits, currency)}
          hint="Advance / overpayment balances"
          icon={Wallet}
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>How profit is calculated</CardTitle>
          <CardDescription>Accrual view for the current month</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
          <p>
            <span className="font-medium text-[var(--foreground)]">
              Month profit
            </span>{" "}
            equals{" "}
            <span className="font-medium text-teal-800">sales revenue</span>{" "}
            from recorded deliveries minus the{" "}
            <span className="font-medium text-teal-800">cost of cans</span>{" "}
            delivered minus{" "}
            <span className="font-medium text-teal-800">operating expenses</span>{" "}
            logged on the expenses page.
          </p>
          <p>
            Customer{" "}
            <span className="font-medium text-[var(--foreground)]">
              payments
            </span>{" "}
            collect cash against outstanding balances; they do not increase sales
            revenue. Outstanding receivables show what is still owed on
            deliveries, while customer credits show prepaid balances.
          </p>
          <p>
            Current month figures: revenue{" "}
            {formatMoney(stats.monthRevenue, currency)}, expenses{" "}
            {formatMoney(stats.monthExpenses, currency)}, profit{" "}
            {formatMoney(stats.monthProfit, currency)}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}