import { fetchSettings } from "@/actions";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const settings = await fetchSettings();

  return (
    <div>
      <PageHeader
        title="Settings"
        description={`Defaults for ${settings.businessName || "your business"}`}
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Business defaults</CardTitle>
          <CardDescription>
            Used when deliveries do not specify price or cost per can.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm
            initial={{
              defaultSellingPricePerCan: settings.defaultSellingPricePerCan,
              defaultCostPerCan: settings.defaultCostPerCan,
              currency: settings.currency,
              businessPhone: settings.businessPhone ?? "",
              businessAddress: settings.businessAddress ?? "",
              invoicePrefix: settings.invoicePrefix ?? "WS",
              lowStockThreshold: settings.lowStockThreshold,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}