import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const CustomerSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true, default: "" },
    area: { type: String, trim: true, default: "", index: true },
    customerType: {
      type: String,
      enum: ["regular", "wholesale", "retail", "corporate"],
      default: "regular",
    },
    sellingPricePerCan: {
      type: Schema.Types.Decimal128,
      required: true,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
    },
    openingBalance: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
    },
    openingCanBalance: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
      index: true,
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

CustomerSchema.index({ businessId: 1, phone: 1 });
CustomerSchema.index({ businessId: 1, name: 1 });
CustomerSchema.index({ businessId: 1, status: 1, area: 1 });

export type CustomerDocument = InferSchemaType<typeof CustomerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Customer = models.Customer || model("Customer", CustomerSchema);
