import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const BusinessSettingsSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      unique: true,
      index: true,
    },
    defaultSellingPricePerCan: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("100.00"),
    },
    defaultCostPerCan: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("60.00"),
    },
    currency: { type: String, default: "PKR" },
    businessPhone: { type: String, default: "" },
    businessAddress: { type: String, default: "" },
    invoicePrefix: { type: String, default: "WS" },
    lowStockThreshold: { type: Number, default: 20 },
    timezone: { type: String, default: "Asia/Karachi" },
  },
  { timestamps: true }
);

export type BusinessSettingsDocument = InferSchemaType<
  typeof BusinessSettingsSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const BusinessSettings =
  models.BusinessSettings || model("BusinessSettings", BusinessSettingsSchema);
