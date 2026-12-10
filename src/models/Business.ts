import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const BusinessSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    currency: { type: String, default: "PKR" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type BusinessDocument = InferSchemaType<typeof BusinessSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Business = models.Business || model("Business", BusinessSchema);
