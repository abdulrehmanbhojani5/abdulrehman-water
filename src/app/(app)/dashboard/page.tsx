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
        description="Delivery, kamai, kharchay, aur stock ka overview."
      />

      <p className="mb-4 rounded-lg border border-[var(--border)] bg-[var(--primary-soft)]/40 px-4 py-3 text-sm text-[var(--muted-foreground)]">
        <span className="font-medium text-[var(--foreground)]">Mahine ka munafa</span>{" "}
        sales se cost aur operating kharchay minus karke nikalta hai — sirf gahakon
        se wasooli se nahi.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <StatCard
          title="Gahak"
          value={stats.totalCustomers}
          hint={`${stats.activeCustomers} active`}
          icon={Users}
        />
        <StatCard
          title="Aaj ki delivery"
          value={stats.todayDeliveries}
          icon={Truck}
        />
        <StatCard
          title="Aaj ki kamai"
          value={formatMoney(stats.todayRevenue)}
          icon={Banknote}
          tone="success"
        />
        <StatCard
          title="Is mahine ki kamai"
          value={formatMoney(stats.monthRevenue)}
          icon={TrendingUp}
        />
        <StatCard
          title="Is mahine ke kharchay"
          value={formatMoney(stats.monthExpenses)}
          icon={Receipt}
          tone="warning"
        />
        <StatCard
          title="Mahine ka munafa"
          value={formatMoney(stats.monthProfit)}
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          title="Baqi wasooli"
          value={formatMoney(stats.outstandingReceivables)}
          hint="Gahak aap ko kitna dena hai"
          icon={AlertCircle}
          tone="warning"
        />
        <StatCard
          title="Gahak ka advance"
          value={formatMoney(stats.customerCredits)}
          hint="Pehle se jama balance"
          icon={Wallet}
        />
        <StatCard
          title="Stock (bharay cans)"
          value={stats.filledCansAvailable}
          hint={`${stats.emptyCansAvailable} khali · ${stats.cansWithCustomers} gahak ke paas`}
          icon={Package}
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Kamai ka trend</CardTitle>
          <CardDescription>
            Is mahine rozana delivery ki kamai
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RevenueChart data={chart} />
        </CardContent>
      </Card>
    </div>
  );
}