import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const InventoryTransactionSchema = new Schema(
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
    },
    transactionType: {
      type: String,
      enum: [
        "purchase",
        "delivery",
        "return",
        "damage",
        "loss",
        "adjustment",
        "recovery",
      ],
      required: true,
      index: true,
    },
    filledCans: { type: Number, default: 0 },
    emptyCans: { type: Number, default: 0 },
    quantity: { type: Number, required: true },
    referenceId: { type: Schema.Types.ObjectId },
    reason: { type: String, default: "" },
    transactionDate: { type: Date, required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

InventoryTransactionSchema.index({
  businessId: 1,
  transactionDate: -1,
});
InventoryTransactionSchema.index({
  businessId: 1,
  transactionType: 1,
  transactionDate: -1,
});

export type InventoryTransactionDocument = InferSchemaType<
  typeof InventoryTransactionSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const InventoryTransaction =
  models.InventoryTransaction ||
  model("InventoryTransaction", InventoryTransactionSchema);
