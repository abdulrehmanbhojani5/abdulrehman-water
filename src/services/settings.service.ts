import { connectDB } from "@/lib/mongodb";
import { BusinessSettings } from "@/models/BusinessSettings";
import { Business } from "@/models/Business";
import { toDecimal128, decimalToString } from "@/lib/money";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { settingsSchema } from "@/validations";

type SettingsInput = z.infer<typeof settingsSchema>;

export async function getSettings(businessId: string) {
  await connectDB();
  let settings = await BusinessSettings.findOne({ businessId }).lean();
  if (!settings) {
    const created = await BusinessSettings.create({
      businessId,
      defaultSellingPricePerCan: toDecimal128("100.00"),
      defaultCostPerCan: toDecimal128("60.00"),
    });
    settings = created.toObject();
  }

  const business = await Business.findById(businessId).lean();

  return {
    _id: String(settings._id),
    businessId: String(settings.businessId),
    businessName: business?.name ?? "",
    defaultSellingPricePerCan: decimalToString(
      settings.defaultSellingPricePerCan
    ),
    defaultCostPerCan: decimalToString(settings.defaultCostPerCan),
    currency: settings.currency,
    businessPhone: settings.businessPhone,
    businessAddress: settings.businessAddress,
    invoicePrefix: settings.invoicePrefix,
    lowStockThreshold: settings.lowStockThreshold,
    timezone: settings.timezone,
  };
}

export async function updateSettings(
  businessId: string,
  userId: string,
  input: SettingsInput
) {
  await connectDB();
  const settings = await BusinessSettings.findOneAndUpdate(
    { businessId },
    {
      $set: {
        defaultSellingPricePerCan: toDecimal128(input.defaultSellingPricePerCan),
        defaultCostPerCan: toDecimal128(input.defaultCostPerCan),
        currency: input.currency,
        businessPhone: input.businessPhone,
        businessAddress: input.businessAddress,
        invoicePrefix: input.invoicePrefix,
        lowStockThreshold: input.lowStockThreshold,
      },
    },
    { new: true, upsert: true }
  ).lean();

  await writeAuditLog({
    businessId,
    userId,
    action: "settings.update",
    entityType: "BusinessSettings",
    entityId: settings?._id,
    details: input as unknown as Record<string, unknown>,
  });

  return getSettings(businessId);
}
