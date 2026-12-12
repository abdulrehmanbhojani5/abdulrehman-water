import { fetchExpenses, fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { ExpenseForm } from "@/components/expenses/expense-form";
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
import type { ExpenseCategory, PaymentMethod, SerializedExpense } from "@/types";

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  fuel: "Fuel (Diesel/Petrol)",
  salaries: "Tankha / Salaries",
  maintenance: "Maintenance",
  utilities: "Bills (Bijli/Pani)",
  rent: "Rent",
  purchase: "Purchase (Stock)",
  transport: "Transport",
  other: "Other",
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  jazzcash: "JazzCash",
  easypaisa: "EasyPaisa",
  card: "Card",
  other: "Other",
};

export default async function ExpensesPage() {
  const [expenses, settings] = await Promise.all([
    fetchExpenses() as Promise<SerializedExpense[]>,
    fetchSettings(),
  ]);
  const currency = settings.currency;

  return (
    <div>
      <PageHeader
        title="Kharchay"
        description="Business ke kharchay jo mahine ke munafe se minus hote hain."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Hali kharchay</CardTitle>
            <CardDescription>Aakhri 100 entries</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="px-4 py-3 font-medium">Tareekh</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium text-right">Rakam</th>
                  <th className="px-4 py-3 font-medium">Tareeqa</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-[var(--muted-foreground)]"
                    >
                      Abhi koi kharcha record nahi.
                    </td>
                  </tr>
                ) : (
                  expenses.map((e) => (
                    <tr
                      key={e._id}
                      className="border-b border-[var(--border)] last:border-0"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatDate(e.expenseDate)}
                      </td>
                      <td className="px-4 py-3 font-medium">{e.title}</td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">
                          {CATEGORY_LABELS[e.category as ExpenseCategory] ?? e.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatMoney(e.amount, currency)}
                      </td>
                      <td className="px-4 py-3">
                        {PAYMENT_METHOD_LABELS[e.paymentMethod as PaymentMethod] ??
                          e.paymentMethod}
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
            <CardTitle>Naya kharcha</CardTitle>
            <CardDescription>Dashboard ke munafe mein shamil hoga.</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}