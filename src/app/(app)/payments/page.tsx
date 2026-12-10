import Link from "next/link";
import { fetchCustomers, fetchPayments, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { PaymentForm } from "@/components/payments/payment-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import type {
  PopulatedCustomerRef,
  SerializedCustomer,
  SerializedPayment,
} from "@/types";

function resolveCustomer(
  customerId: string | PopulatedCustomerRef
): { id: string; name: string } {
  if (typeof customerId === "string") {
    return { id: customerId, name: "Customer" };
  }
  return { id: customerId._id, name: customerId.name ?? "Customer" };
}

export default async function PaymentsPage() {
  const [payments, customers, settings] = await Promise.all([
    fetchPayments() as Promise<SerializedPayment[]>,
    fetchCustomers() as Promise<SerializedCustomer[]>,
    fetchSettings(),
  ]);
  const currency = settings.currency;

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Customer collections reduce outstanding balances; excess becomes credit."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Recent payments</CardTitle>
            <CardDescription>Not counted as sales revenue</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Reference</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      No payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => {
                    const customer = resolveCustomer(p.customerId);
                    return (
                      <tr
                        key={p._id}
                        className="border-b border-[var(--border)] last:border-0"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(p.paymentDate)}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/customers/${customer.id}`}
                            className="font-medium text-teal-800 hover:underline"
                          >
                            {customer.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right font-medium tabular-nums">
                          {formatMoney(p.amount, currency)}
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {p.paymentMethod.replace("_", " ")}
                        </td>
                        <td className="px-4 py-3 text-[var(--muted-foreground)]">
                          {p.referenceNumber || "—"}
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
            <CardTitle>Record payment</CardTitle>
            <CardDescription>Posts a credit on the customer ledger.</CardDescription>
          </CardHeader>
          <CardContent>
            <PaymentForm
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