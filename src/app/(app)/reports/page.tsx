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
        title="Hisab"
        description="Is mahine tak aap ke pani business ka mali summary."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Mahine ki kamai (sales)"
          value={formatMoney(stats.monthRevenue, currency)}
          hint="Delivery se — wasooli se nahi"
          icon={TrendingUp}
        />
        <StatCard
          title="Mahine ke kharchay"
          value={formatMoney(stats.monthExpenses, currency)}
          icon={Receipt}
          tone="warning"
        />
        <StatCard
          title="Mahine ka munafa"
          value={formatMoney(stats.monthProfit, currency)}
          hint="Kamai − cost − kharchay"
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          title="Baqi wasooli"
          value={formatMoney(stats.outstandingReceivables, currency)}
          hint="Gahak abhi kitna dena hain"
          icon={AlertCircle}
          tone="warning"
        />
        <StatCard
          title="Gahak ka advance"
          value={formatMoney(stats.customerCredits, currency)}
          hint="Pehle se jama / zyada ada"
          icon={Wallet}
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Munafa kaise nikalta hai</CardTitle>
          <CardDescription>Is mahine ka accrual hisaab</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
          <p>
            <span className="font-medium text-[var(--foreground)]">
              Mahine ka munafa
            </span>{" "}
            recorded delivery ki{" "}
            <span className="font-medium text-teal-800">sales kamai</span> minus
            di gayi cans ki{" "}
            <span className="font-medium text-teal-800">cost</span> minus kharchay
            page par likhe{" "}
            <span className="font-medium text-teal-800">operating kharchay</span>{" "}
            hota hai.
          </p>
          <p>
            Gahak se{" "}
            <span className="font-medium text-[var(--foreground)]">wasooli</span>{" "}
            baqi balance kam karti hai; sales kamai nahi badhati. Baqi wasooli delivery
            par jo abhi ada nahi hua; advance credit pehle se jama balance dikhati hai.
          </p>
          <p>
            Is mahine: kamai {formatMoney(stats.monthRevenue, currency)}, kharchay{" "}
            {formatMoney(stats.monthExpenses, currency)}, munafa{" "}
            {formatMoney(stats.monthProfit, currency)}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}