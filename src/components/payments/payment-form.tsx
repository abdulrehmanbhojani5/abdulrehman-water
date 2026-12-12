"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createPaymentAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { PaymentMethod } from "@/types";
import type { CustomerOption } from "@/components/deliveries/delivery-form";

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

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

export function PaymentForm({ customers }: { customers: CustomerOption[] }) {
  const router = useRouter();
  const activeCustomers = useMemo(
    () => customers.filter((c) => c.status === "active"),
    [customers]
  );
  const [pending, setPending] = useState(false);
  const [customerId, setCustomerId] = useState(activeCustomers[0]?._id ?? "");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentDate, setPaymentDate] = useState(todayInputDate());
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId) {
      toast.error("Pehle gahak select karein");
      return;
    }
    setPending(true);
    try {
      const result = await createPaymentAction({
        customerId,
        amount,
        paymentMethod,
        paymentDate,
        referenceNumber,
        notes,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Wasooli save ho gayi");
      setAmount("");
      setReferenceNumber("");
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
          <Label htmlFor="paymentCustomer">Gahak</Label>
          <Select
            id="paymentCustomer"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="" disabled>
              Gahak select karein
            </option>
            {activeCustomers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.phone})
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount">Rakam (amount)</Label>
          <Input
            id="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            inputMode="decimal"
            placeholder="Kitna paisa mila — jaise 500.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="paymentDate">Wasooli ki tareekh</Label>
          <Input
            id="paymentDate"
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="paymentMethod">Payment ka tareeqa</Label>
          <Select
            id="paymentMethod"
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
        <div className="space-y-2">
          <Label htmlFor="referenceNumber">Reference #</Label>
          <Input
            id="referenceNumber"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder="Transaction ya receipt number"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="paymentNotes">Notes</Label>
          <Textarea
            id="paymentNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Koi note ho to likhein"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending || activeCustomers.length === 0}>
        {pending ? "Save ho raha hai..." : "Wasooli save karein"}
      </Button>
    </form>
  );
}