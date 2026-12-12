"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createExpenseAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ExpenseCategory, PaymentMethod } from "@/types";

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

const CATEGORIES: ExpenseCategory[] = [
  "fuel",
  "salaries",
  "maintenance",
  "utilities",
  "rent",
  "purchase",
  "transport",
  "other",
];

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

const PAYMENT_METHODS: PaymentMethod[] = [
  "cash",
  "bank_transfer",
  "jazzcash",
  "easypaisa",
  "card",
  "other",
];

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  jazzcash: "JazzCash",
  easypaisa: "EasyPaisa",
  card: "Card",
  other: "Other",
};

export function ExpenseForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("fuel");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(todayInputDate());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [notes, setNotes] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const result = await createExpenseAction({
        title,
        category,
        amount,
        expenseDate,
        paymentMethod,
        notes,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Kharcha save ho gaya");
      setTitle("");
      setAmount("");
      setNotes("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Naam / title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            placeholder="Jaise route A ka diesel"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseAmount">Rakam</Label>
          <Input
            id="expenseAmount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            inputMode="decimal"
            placeholder="Kitna kharcha — jaise 2000.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseDate">Kharchay ki tareekh</Label>
          <Input
            id="expenseDate"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expensePaymentMethod">Kis se ada kiya</Label>
          <Select
            id="expensePaymentMethod"
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(e.target.value as PaymentMethod)
            }
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS[m]}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="expenseNotes">Notes</Label>
          <Textarea
            id="expenseNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Koi tafseel ho to likhein"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Save ho raha hai..." : "Kharcha add karein"}
      </Button>
    </form>
  );
}