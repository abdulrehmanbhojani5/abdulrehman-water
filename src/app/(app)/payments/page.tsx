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
  PaymentMethod,
} from "@/types";

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  jazzcash: "JazzCash",
  easypaisa: "EasyPaisa",
  card: "Card",
  other: "Other",
};

function resolveCustomer(
  customerId: string | PopulatedCustomerRef
): { id: string; name: string } {
  if (typeof customerId === "string") {
    return { id: customerId, name: "Gahak" };
  }
  return { id: customerId._id, name: customerId.name ?? "Gahak" };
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
        title="Wasooli"
        description="Gahak se paisa lene par baqi kam hota hai; zyada ada par credit ban jati hai."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Hali wasooli</CardTitle>
            <CardDescription>Yeh sales revenue mein count nahi hoti</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Tareekh</th>
                  <th className="px-4 py-3 font-medium">Gahak</th>
                  <th className="px-4 py-3 font-medium text-right">Rakam</th>
                  <th className="px-4 py-3 font-medium">Tareeqa</th>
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
                      Abhi koi wasooli record nahi.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => {
                    const customer = resolveCustomer(p.customerId);
                    const methodLabel =
                      PAYMENT_METHOD_LABELS[p.paymentMethod as PaymentMethod] ??
                      p.paymentMethod;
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
                        <td className="px-4 py-3">{methodLabel}</td>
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
            <CardTitle>Wasooli likhein</CardTitle>
            <CardDescription>Gahak ke hisab mein credit likhi jayegi.</CardDescription>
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