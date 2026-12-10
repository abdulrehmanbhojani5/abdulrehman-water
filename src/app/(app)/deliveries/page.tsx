import { fetchCustomers, fetchDeliveries, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { DeliveryForm } from "@/components/deliveries/delivery-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import type {
  PopulatedCustomerRef,
  SerializedCustomer,
  SerializedDelivery,
} from "@/types";

function resolveCustomer(
  customerId: string | PopulatedCustomerRef
): { id: string; name: string } {
  if (typeof customerId === "string") {
    return { id: customerId, name: "Customer" };
  }
  return { id: customerId._id, name: customerId.name ?? "Customer" };
}

function paymentBadge(
  status: string
): "success" | "warning" | "danger" | "default" {
  if (status === "paid" || status === "overpaid") return "success";
  if (status === "partial") return "warning";
  if (status === "unpaid") return "danger";
  return "default";
}

export default async function DeliveriesPage() {
  const [deliveries, customers, settings] = await Promise.all([
    fetchDeliveries() as Promise<SerializedDelivery[]>,
    fetchCustomers() as Promise<SerializedCustomer[]>,
    fetchSettings(),
  ]);
  const currency = settings.currency;

  return (
    <div>
      <PageHeader
        title="Deliveries"
        description="Record can deliveries, returns, and partial payments."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Card>
          <CardHeader>
            <CardTitle>Recent deliveries</CardTitle>
            <CardDescription>Latest 100 delivery records</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium text-right">Filled</th>
                  <th className="px-4 py-3 font-medium text-right">Returned</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium text-right">Paid</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      No deliveries recorded yet.
                    </td>
                  </tr>
                ) : (
                  deliveries.map((d) => {
                    const customer = resolveCustomer(d.customerId);
                    return (
                      <tr
                        key={d._id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(d.deliveryDate)}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/customers/${customer.id}`}
                            className="font-medium text-teal-800 hover:underline"
                          >
                            {customer.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {d.filledCansDelivered}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {d.emptyCansReturned}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatMoney(d.totalAmount, currency)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatMoney(d.amountPaid, currency)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={paymentBadge(d.paymentStatus)}>
                            {d.paymentStatus}
                          </Badge>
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
            <CardTitle>New delivery</CardTitle>
            <CardDescription>
              Updates customer ledger, revenue, and inventory.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeliveryForm
              customers={customers.map((c) => ({
                _id: c._id,
                name: c.name,
                phone: c.phone,
                sellingPricePerCan: c.sellingPricePerCan,
                status: String(c.status),
              }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}