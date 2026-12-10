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
      toast.success("Customer created");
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
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            minLength={2}
            placeholder="Customer name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
            minLength={7}
            placeholder="03xx xxxxxxx"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">Area</Label>
          <Input
            id="area"
            value={form.area}
            onChange={(e) => update("area", e.target.value)}
            placeholder="Locality / route"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Street address"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="customerType">Customer type</Label>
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
          <Label htmlFor="sellingPricePerCan">Selling price per can</Label>
          <Input
            id="sellingPricePerCan"
            value={form.sellingPricePerCan}
            onChange={(e) => update("sellingPricePerCan", e.target.value)}
            required
            inputMode="decimal"
            placeholder="100.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="openingBalance">Opening balance (owed)</Label>
          <Input
            id="openingBalance"
            value={form.openingBalance}
            onChange={(e) => update("openingBalance", e.target.value)}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="openingCanBalance">Opening can balance</Label>
          <Input
            id="openingCanBalance"
            type="number"
            min={0}
            value={form.openingCanBalance}
            onChange={(e) => update("openingCanBalance", e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={3}
            placeholder="Delivery instructions, discounts, etc."
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Add customer"}
      </Button>
    </form>
  );
}

export const CreateCustomerForm = CustomerForm;