import Link from "next/link";
import { fetchCustomers, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { CreateCustomerForm } from "@/components/customers/customer-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import type { SerializedCustomer } from "@/types";

function statusVariant(
  status: string
): "default" | "success" | "warning" | "danger" | "muted" {
  if (status === "active") return "success";
  if (status === "blocked") return "danger";
  return "muted";
}

export default async function CustomersPage() {
  const [customers, settings] = await Promise.all([
    fetchCustomers() as Promise<SerializedCustomer[]>,
    fetchSettings(),
  ]);

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Manage customers, pricing, and opening balances."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>All customers</CardTitle>
            <CardDescription>
              {customers.length} customer{customers.length === 1 ? "" : "s"}{" "}
              registered
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Area</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Price / can</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      No customers yet. Add your first customer using the form.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr
                      key={c._id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-teal-50/40"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/customers/${c._id}`}
                          className="font-medium text-teal-800 hover:underline"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{c.phone}</td>
                      <td className="px-4 py-3">{c.area || "—"}</td>
                      <td className="px-4 py-3 capitalize">{c.customerType}</td>
                      <td className="px-4 py-3">
                        {formatMoney(c.sellingPricePerCan, settings.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(String(c.status))}>
                          {c.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>New customer</CardTitle>
            <CardDescription>
              Opening balance and cans post to the customer ledger.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateCustomerForm
              defaultSellingPrice={settings.defaultSellingPricePerCan}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}