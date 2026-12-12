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

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  paid: "Paid",
  overpaid: "Zyada ada",
  partial: "Kuch ada",
  unpaid: "Ada nahi",
};

function resolveCustomer(
  customerId: string | PopulatedCustomerRef
): { id: string; name: string } {
  if (typeof customerId === "string") {
    return { id: customerId, name: "Gahak" };
  }
  return { id: customerId._id, name: customerId.name ?? "Gahak" };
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
        title="Delivery"
        description="Cans ki delivery, wapasi, aur adhi wasooli yahan likhein."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Card>
          <CardHeader>
            <CardTitle>Hali delivery</CardTitle>
            <CardDescription>Aakhri 100 delivery records</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Tareekh</th>
                  <th className="px-4 py-3 font-medium">Gahak</th>
                  <th className="px-4 py-3 font-medium text-right">Bharay</th>
                  <th className="px-4 py-3 font-medium text-right">Wapas</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium text-right">Ada</th>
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
                      Abhi koi delivery record nahi.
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
                            {PAYMENT_STATUS_LABELS[d.paymentStatus] ?? d.paymentStatus}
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
            <CardTitle>Nayi delivery</CardTitle>
            <CardDescription>
              Gahak ka hisab, kamai, aur stock update ho jayega.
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