import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const CustomerLedgerSchema = new Schema(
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
    entryType: {
      type: String,
      enum: ["opening", "delivery", "payment", "adjustment", "credit"],
      required: true,
    },
    referenceId: { type: Schema.Types.ObjectId },
    referenceModel: {
      type: String,
      enum: ["Delivery", "Payment", "Customer", "Adjustment"],
    },
    description: { type: String, required: true },
    debit: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
    },
    credit: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
    },
    balance: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    canBalance: { type: Number, default: 0 },
    entryDate: { type: Date, required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

CustomerLedgerSchema.index({ businessId: 1, customerId: 1, entryDate: 1, createdAt: 1 });
CustomerLedgerSchema.index({ businessId: 1, entryType: 1, entryDate: -1 });

export type CustomerLedgerDocument = InferSchemaType<typeof CustomerLedgerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CustomerLedger =
  models.CustomerLedger || model("CustomerLedger", CustomerLedgerSchema);
