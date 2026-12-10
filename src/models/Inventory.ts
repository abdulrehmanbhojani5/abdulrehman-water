import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const InventorySchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      unique: true,
      index: true,
    },
    totalCansOwned: { type: Number, default: 0, min: 0 },
    filledCansAvailable: { type: Number, default: 0, min: 0 },
    emptyCansAvailable: { type: Number, default: 0, min: 0 },
    cansWithCustomers: { type: Number, default: 0, min: 0 },
    damagedCans: { type: Number, default: 0, min: 0 },
    lostCans: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export type InventoryDocument = InferSchemaType<typeof InventorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Inventory =
  models.Inventory || model("Inventory", InventorySchema);
