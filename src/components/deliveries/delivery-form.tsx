"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createDeliveryAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type CustomerOption = {
  _id: string;
  name: string;
  phone: string;
  sellingPricePerCan: string;
  status: string;
};

function todayInputDate() {
  return new Date().toISOString().slice(0, 10);
}

export function DeliveryForm({ customers }: { customers: CustomerOption[] }) {
  const router = useRouter();
  const activeCustomers = useMemo(
    () => customers.filter((c) => c.status === "active"),
    [customers]
  );
  const [pending, setPending] = useState(false);
  const [customerId, setCustomerId] = useState(activeCustomers[0]?._id ?? "");
  const [deliveryDate, setDeliveryDate] = useState(todayInputDate());
  const [filledCansDelivered, setFilledCansDelivered] = useState("1");
  const [emptyCansReturned, setEmptyCansReturned] = useState("0");
  const [sellingPricePerCan, setSellingPricePerCan] = useState("");
  const [costPerCan, setCostPerCan] = useState("");
  const [amountPaid, setAmountPaid] = useState("0");
  const [notes, setNotes] = useState("");

  function onCustomerChange(id: string) {
    setCustomerId(id);
    const customer = activeCustomers.find((c) => c._id === id);
    if (customer && !sellingPricePerCan) {
      setSellingPricePerCan(customer.sellingPricePerCan);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId) {
      toast.error("Select a customer");
      return;
    }
    setPending(true);
    try {
      const payload: Record<string, unknown> = {
        customerId,
        deliveryDate,
        filledCansDelivered: Number(filledCansDelivered),
        emptyCansReturned: Number(emptyCansReturned) || 0,
        amountPaid: amountPaid || "0",
        notes,
      };
      if (sellingPricePerCan.trim()) {
        payload.sellingPricePerCan = sellingPricePerCan.trim();
      }
      if (costPerCan.trim()) {
        payload.costPerCan = costPerCan.trim();
      }

      const result = await createDeliveryAction(payload);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Delivery recorded");
      setFilledCansDelivered("1");
      setEmptyCansReturned("0");
      setAmountPaid("0");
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
          <Label htmlFor="customerId">Customer</Label>
          <Select
            id="customerId"
            value={customerId}
            onChange={(e) => onCustomerChange(e.target.value)}
            required
          >
            <option value="" disabled>
              Select customer
            </option>
            {activeCustomers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.phone})
              </option>
            ))}
          </Select>
          {activeCustomers.length === 0 ? (
            <p className="text-xs text-amber-700">
              No active customers. Activate or create a customer first.
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="deliveryDate">Delivery date</Label>
          <Input
            id="deliveryDate"
            type="date"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filledCansDelivered">Filled cans delivered</Label>
          <Input
            id="filledCansDelivered"
            type="number"
            min={1}
            value={filledCansDelivered}
            onChange={(e) => setFilledCansDelivered(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emptyCansReturned">Empty cans returned</Label>
          <Input
            id="emptyCansReturned"
            type="number"
            min={0}
            value={emptyCansReturned}
            onChange={(e) => setEmptyCansReturned(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sellingPricePerCan">Selling price / can (optional)</Label>
          <Input
            id="sellingPricePerCan"
            value={sellingPricePerCan}
            onChange={(e) => setSellingPricePerCan(e.target.value)}
            placeholder="Uses customer default"
            inputMode="decimal"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="costPerCan">Cost / can (optional)</Label>
          <Input
            id="costPerCan"
            value={costPerCan}
            onChange={(e) => setCostPerCan(e.target.value)}
            placeholder="Uses business default"
            inputMode="decimal"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="amountPaid">Amount paid now</Label>
          <Input
            id="amountPaid"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="deliveryNotes">Notes</Label>
          <Textarea
            id="deliveryNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />
        </div>
      </div>
      <Button type="submit" disabled={pending || activeCustomers.length === 0}>
        {pending ? "Saving..." : "Record delivery"}
      </Button>
    </form>
  );
}