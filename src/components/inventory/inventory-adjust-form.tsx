"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adjustInventoryAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { InventoryTransactionType } from "@/types";

type AdjustType = Extract<
  InventoryTransactionType,
  "purchase" | "damage" | "loss" | "adjustment" | "recovery"
>;

const ADJUST_TYPES: AdjustType[] = [
  "purchase",
  "damage",
  "loss",
  "adjustment",
  "recovery",
];

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

export function InventoryAdjustForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [transactionType, setTransactionType] = useState<AdjustType>("purchase");
  const [filledCans, setFilledCans] = useState("0");
  const [emptyCans, setEmptyCans] = useState("0");
  const [transactionDate, setTransactionDate] = useState(todayInputDate());
  const [reason, setReason] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const result = await adjustInventoryAction({
        transactionType,
        filledCans: Number(filledCans) || 0,
        emptyCans: Number(emptyCans) || 0,
        transactionDate,
        reason,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Inventory updated");
      setFilledCans("0");
      setEmptyCans("0");
      setReason("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="transactionType">Transaction type</Label>
          <Select
            id="transactionType"
            value={transactionType}
            onChange={(e) =>
              setTransactionType(e.target.value as AdjustType)
            }
          >
            {ADJUST_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="filledCans">Filled cans change</Label>
          <Input
            id="filledCans"
            type="number"
            value={filledCans}
            onChange={(e) => setFilledCans(e.target.value)}
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Positive adds stock; negative removes (where allowed).
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="emptyCans">Empty cans change</Label>
          <Input
            id="emptyCans"
            type="number"
            value={emptyCans}
            onChange={(e) => setEmptyCans(e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="transactionDate">Date</Label>
          <Input
            id="transactionDate"
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="reason">Reason</Label>
          <Textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Supplier refill, damaged cans, stock count, etc."
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Apply adjustment"}
      </Button>
    </form>
  );
}