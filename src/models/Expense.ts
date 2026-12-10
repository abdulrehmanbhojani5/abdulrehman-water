import mongoose, { Schema, models, model, type InferSchemaType } from "mongoose";

const ExpenseSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "fuel",
        "salaries",
        "maintenance",
        "utilities",
        "rent",
        "purchase",
        "transport",
        "other",
      ],
      required: true,
      index: true,
    },
    amount: {
      type: Schema.Types.Decimal128,
      required: true,
    },
    expenseDate: { type: Date, required: true, index: true },
    paymentMethod: {
      type: String,
      enum: ["cash", "bank_transfer", "jazzcash", "easypaisa", "card", "other"],
      default: "cash",
    },
    notes: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ExpenseSchema.index({ businessId: 1, expenseDate: -1 });
ExpenseSchema.index({ businessId: 1, category: 1, expenseDate: -1 });

export type ExpenseDocument = InferSchemaType<typeof ExpenseSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Expense = models.Expense || model("Expense", ExpenseSchema);
