"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateSettingsAction } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type SettingsFormValues = {
  defaultSellingPricePerCan: string;
  defaultCostPerCan: string;
  currency: string;
  businessPhone: string;
  businessAddress: string;
  invoicePrefix: string;
  lowStockThreshold: number;
};

export function SettingsForm({ initial }: { initial: SettingsFormValues }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState(initial);

  function update<K extends keyof SettingsFormValues>(
    key: K,
    value: SettingsFormValues[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const result = await updateSettingsAction({
        ...form,
        lowStockThreshold: Number(form.lowStockThreshold),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Settings save ho gayi");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="defaultSellingPricePerCan">Default selling price / can</Label>
          <Input
            id="defaultSellingPricePerCan"
            value={form.defaultSellingPricePerCan}
            onChange={(e) =>
              update("defaultSellingPricePerCan", e.target.value)
            }
            required
            inputMode="decimal"
            placeholder="Jaise 100.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="defaultCostPerCan">Default cost / can</Label>
          <Input
            id="defaultCostPerCan"
            value={form.defaultCostPerCan}
            onChange={(e) => update("defaultCostPerCan", e.target.value)}
            required
            inputMode="decimal"
            placeholder="Jaise 50.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currency">Currency code</Label>
          <Input
            id="currency"
            value={form.currency}
            onChange={(e) => update("currency", e.target.value)}
            required
            maxLength={8}
            placeholder="PKR"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="invoicePrefix">Invoice prefix</Label>
          <Input
            id="invoicePrefix"
            value={form.invoicePrefix}
            onChange={(e) => update("invoicePrefix", e.target.value)}
            placeholder="WS"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="businessPhone">Business phone</Label>
          <Input
            id="businessPhone"
            value={form.businessPhone}
            onChange={(e) => update("businessPhone", e.target.value)}
            placeholder="Phone number likhein"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lowStockThreshold">Kam stock alert (bharay cans)</Label>
          <Input
            id="lowStockThreshold"
            type="number"
            min={0}
            value={form.lowStockThreshold}
            onChange={(e) =>
              update("lowStockThreshold", Number(e.target.value) || 0)
            }
            placeholder="20"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="businessAddress">Business address</Label>
          <Textarea
            id="businessAddress"
            value={form.businessAddress}
            onChange={(e) => update("businessAddress", e.target.value)}
            rows={3}
            placeholder="Shop ya office ka address likhein"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Save ho raha hai..." : "Save karein"}
      </Button>
    </form>
  );
}