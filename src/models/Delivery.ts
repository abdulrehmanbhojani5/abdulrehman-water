import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const DeliverySchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    deliveryDate: { type: Date, required: true, index: true },
    filledCansDelivered: { type: Number, required: true, min: 0 },
    emptyCansReturned: { type: Number, required: true, min: 0, default: 0 },
    // Historical prices preserved at delivery time
    sellingPricePerCan: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    costPerCan: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    totalAmount: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    amountPaid: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
    },
    remainingAmount: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["paid", "partial", "unpaid", "overpaid"],
      default: "unpaid",
      index: true,
    },
    notes: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

DeliverySchema.index({ businessId: 1, deliveryDate: -1 });
DeliverySchema.index({ businessId: 1, customerId: 1, deliveryDate: -1 });
DeliverySchema.index({ businessId: 1, paymentStatus: 1 });

export type DeliveryDocument = InferSchemaType<typeof DeliverySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Delivery = models.Delivery || model("Delivery", DeliverySchema);
