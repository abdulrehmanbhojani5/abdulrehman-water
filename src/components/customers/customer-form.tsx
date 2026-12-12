"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createCustomerAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CustomerStatus, CustomerType } from "@/types";

const defaultState = {
  name: "",
  phone: "",
  address: "",
  area: "",
  customerType: "regular" as CustomerType,
  sellingPricePerCan: "100.00",
  openingBalance: "0",
  openingCanBalance: "0",
  status: "active" as CustomerStatus,
  notes: "",
};

export function CustomerForm({
  defaultSellingPrice = "100.00",
}: {
  defaultSellingPrice?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    ...defaultState,
    sellingPricePerCan: defaultSellingPrice,
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const result = await createCustomerAction({
        ...form,
        openingCanBalance: Number(form.openingCanBalance) || 0,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Gahak add ho gaya");
      setForm({ ...defaultState, sellingPricePerCan: defaultSellingPrice });
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Naam</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            minLength={2}
            placeholder="Yahan gahak ka naam likhein"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone number</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
            minLength={7}
            placeholder="Phone number likhein (03xx xxxxxxx)"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">Area / Ilaqa</Label>
          <Input
            id="area"
            value={form.area}
            onChange={(e) => update("area", e.target.value)}
            placeholder="Ilaqa ya route likhein"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Pura address likhein"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="customerType">Gahak ki qism</Label>
          <Select
            id="customerType"
            value={form.customerType}
            onChange={(e) =>
              update("customerType", e.target.value as CustomerType)
            }
          >
            <option value="regular">Regular</option>
            <option value="wholesale">Wholesale</option>
            <option value="retail">Retail</option>
            <option value="corporate">Corporate</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            id="status"
            value={form.status}
            onChange={(e) => update("status", e.target.value as CustomerStatus)}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="sellingPricePerCan">Ek can ki selling price (PKR)</Label>
          <Input
            id="sellingPricePerCan"
            value={form.sellingPricePerCan}
            onChange={(e) => update("sellingPricePerCan", e.target.value)}
            required
            inputMode="decimal"
            placeholder="Jaise 100.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="openingBalance">Opening balance (jitna pehle se baqi ho)</Label>
          <Input
            id="openingBalance"
            value={form.openingBalance}
            onChange={(e) => update("openingBalance", e.target.value)}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="openingCanBalance">Pehle se kitni cans gahak ke paas</Label>
          <Input
            id="openingCanBalance"
            type="number"
            min={0}
            value={form.openingCanBalance}
            onChange={(e) => update("openingCanBalance", e.target.value)}
            placeholder="0"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={3}
            placeholder="Delivery ke note, discount, waghera"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Save ho raha hai..." : "Gahak add karein"}
      </Button>
    </form>
  );
}

export const CreateCustomerForm = CustomerForm;