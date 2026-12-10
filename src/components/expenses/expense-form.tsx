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

const PAYMENT_METHODS: PaymentMethod[] = [
  "cash",
  "bank_transfer",
  "jazzcash",
  "easypaisa",
  "card",
  "other",
];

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
      toast.success("Expense recorded");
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
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            placeholder="e.g. Diesel for route A"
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
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseAmount">Amount</Label>
          <Input
            id="expenseAmount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            inputMode="decimal"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseDate">Expense date</Label>
          <Input
            id="expenseDate"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expensePaymentMethod">Paid via</Label>
          <Select
            id="expensePaymentMethod"
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(e.target.value as PaymentMethod)
            }
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m.replace("_", " ")}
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
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Add expense"}
      </Button>
    </form>
  );
}