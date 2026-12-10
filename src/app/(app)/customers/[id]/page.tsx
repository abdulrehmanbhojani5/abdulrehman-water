import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchCustomerDetail, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import type { SerializedCustomerDetail, SerializedLedgerEntry } from "@/types";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [detail, settings] = await Promise.all([
    fetchCustomerDetail(id),
    fetchSettings(),
  ]);

  if (!detail.customer) notFound();

  const customer = detail.customer as SerializedCustomerDetail;
  const ledger = detail.ledger as SerializedLedgerEntry[];
  const { reconcile } = detail;
  const currency = settings.currency;

  return (
    <div>
      <PageHeader
        title={customer.name}
        description={`${customer.phone}${customer.area ? ` · ${customer.area}` : ""}`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/customers">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to customers
            </Link>
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Account balance</CardDescription>
            <CardTitle className="text-xl">
              {formatMoney(customer.currentBalance, currency)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            Positive = customer owes you
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Cans with customer</CardDescription>
            <CardTitle className="text-xl">{customer.currentCanBalance}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Price per can</CardDescription>
            <CardTitle className="text-xl">
              {formatMoney(customer.sellingPricePerCan, currency)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Ledger reconcile</CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              {reconcile.ok ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-700">Balanced</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-700">Mismatch</span>
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            Recorded {formatMoney(reconcile.recorded, currency)} · computed{" "}
            {formatMoney(reconcile.computed, currency)}
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Customer details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[var(--muted-foreground)]">Address</p>
            <p>{customer.address || "—"}</p>
          </div>
          <div>
            <p className="text-[var(--muted-foreground)]">Type</p>
            <p className="capitalize">{customer.customerType}</p>
          </div>
          <div>
            <p className="text-[var(--muted-foreground)]">Status</p>
            <Badge
              variant={
                customer.status === "active"
                  ? "success"
                  : customer.status === "blocked"
                    ? "danger"
                    : "muted"
              }
            >
              {customer.status}
            </Badge>
          </div>
          <div>
            <p className="text-[var(--muted-foreground)]">Notes</p>
            <p>{customer.notes || "—"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ledger</CardTitle>
          <CardDescription>
            Debit increases what the customer owes; credit reduces it.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium text-right">Debit</th>
                <th className="px-4 py-3 font-medium text-right">Credit</th>
                <th className="px-4 py-3 font-medium text-right">Balance</th>
                <th className="px-4 py-3 font-medium text-right">Cans</th>
              </tr>
            </thead>
            <tbody>
              {ledger.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                  >
                    No ledger entries yet.
                  </td>
                </tr>
              ) : (
                ledger.map((entry) => (
                  <tr
                    key={entry._id}
                    className="border-b border-[var(--border)] last:border-0"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatDate(entry.entryDate)}
                    </td>
                    <td className="px-4 py-3 capitalize">{entry.entryType}</td>
                    <td className="px-4 py-3 max-w-xs truncate">
                      {entry.description}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {entry.debit !== "0.00"
                        ? formatMoney(entry.debit, currency)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {entry.credit !== "0.00"
                        ? formatMoney(entry.credit, currency)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatMoney(entry.balance, currency)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {entry.canBalance ?? 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}