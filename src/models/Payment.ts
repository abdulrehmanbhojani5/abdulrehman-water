import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const PaymentSchema = new Schema(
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
    amount: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "bank_transfer", "jazzcash", "easypaisa", "card", "other"],
      default: "cash",
    },
    paymentDate: { type: Date, required: true, index: true },
    referenceNumber: { type: String, trim: true, default: "" },
    notes: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

PaymentSchema.index({ businessId: 1, paymentDate: -1 });
PaymentSchema.index({ businessId: 1, customerId: 1, paymentDate: -1 });

export type PaymentDocument = InferSchemaType<typeof PaymentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Payment = models.Payment || model("Payment", PaymentSchema);
