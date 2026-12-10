import { fetchInventoryPage, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { InventoryAdjustForm } from "@/components/inventory/inventory-adjust-form";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import {
  Droplets,
  PackageOpen,
  Users,
  Boxes,
  AlertTriangle,
  Ban,
} from "lucide-react";
import Link from "next/link";
import type {
  SerializedInventory,
  SerializedInventoryTransaction,
} from "@/types";

export default async function InventoryPage() {
  const [data, settings] = await Promise.all([
    fetchInventoryPage(),
    fetchSettings(),
  ]);
  const inventory = data.inventory as SerializedInventory;
  const transactions = data.transactions as SerializedInventoryTransaction[];
  const lowStock = inventory.filledCansAvailable <= settings.lowStockThreshold;

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Track filled and empty cans in the depot and with customers."
      />

      {lowStock ? (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Filled cans are at or below the low stock threshold (
          {settings.lowStockThreshold}). Consider a purchase adjustment.
        </p>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total cans owned"
          value={inventory.totalCansOwned ?? 0}
          icon={Boxes}
        />
        <StatCard
          title="Filled cans available"
          value={inventory.filledCansAvailable}
          icon={Droplets}
          tone={lowStock ? "warning" : "default"}
        />
        <StatCard
          title="Empty cans available"
          value={inventory.emptyCansAvailable}
          icon={PackageOpen}
        />
        <StatCard
          title="Cans with customers"
          value={inventory.cansWithCustomers}
          icon={Users}
        />
        <StatCard
          title="Damaged cans"
          value={inventory.damagedCans ?? 0}
          icon={AlertTriangle}
          tone="warning"
        />
        <StatCard
          title="Lost cans"
          value={inventory.lostCans ?? 0}
          icon={Ban}
          tone="danger"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Transaction history</CardTitle>
            <CardDescription>
              Deliveries, returns, purchases, and manual adjustments
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium text-right">Filled Δ</th>
                  <th className="px-4 py-3 font-medium text-right">Empty Δ</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      No inventory transactions yet.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => {
                    const customer =
                      t.customerId &&
                      typeof t.customerId === "object" &&
                      "name" in t.customerId
                        ? (t.customerId as {
                            _id: string;
                            name?: string;
                          })
                        : null;
                    return (
                      <tr
                        key={t._id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(t.transactionDate as string)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="muted" className="capitalize">
                            {t.transactionType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {customer ? (
                            <Link
                              href={`/customers/${customer._id}`}
                              className="text-teal-800 hover:underline"
                            >
                              {customer.name ?? "Customer"}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {t.filledCans}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {t.emptyCans}
                        </td>
                        <td className="px-4 py-3 max-w-xs truncate text-[var(--muted-foreground)]">
                          {t.reason || "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adjust stock</CardTitle>
            <CardDescription>
              Manual purchase, damage, loss, recovery, or count correction.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InventoryAdjustForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}