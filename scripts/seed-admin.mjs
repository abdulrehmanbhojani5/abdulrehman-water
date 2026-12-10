/**
 * Seeds a single admin account (no public registration).
 * Usage: npm run seed:admin
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

function loadEnvFile(fileName) {
  const filePath = resolve(process.cwd(), fileName);
  if (!existsSync(filePath)) return;
  const text = readFileSync(filePath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@aqualledger.com").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123";
const ADMIN_NAME = process.env.ADMIN_NAME || "Admin";
const BUSINESS_NAME = process.env.BUSINESS_NAME || "AquaLedger Water Supply";

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Set it in .env.local first.");
  process.exit(1);
}

const { Schema, Types } = mongoose;

const BusinessSchema = new Schema(
  {
    name: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    currency: { type: String, default: "PKR" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const UserSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: { type: String, default: "admin" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

const BusinessSettingsSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, unique: true },
    defaultSellingPricePerCan: Schema.Types.Decimal128,
    defaultCostPerCan: Schema.Types.Decimal128,
    currency: { type: String, default: "PKR" },
    businessPhone: { type: String, default: "" },
    businessAddress: { type: String, default: "" },
    invoicePrefix: { type: String, default: "WS" },
    lowStockThreshold: { type: Number, default: 20 },
    timezone: { type: String, default: "Asia/Karachi" },
  },
  { timestamps: true }
);

const InventorySchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, unique: true },
    totalCansOwned: { type: Number, default: 0 },
    filledCansAvailable: { type: Number, default: 0 },
    emptyCansAvailable: { type: Number, default: 0 },
    cansWithCustomers: { type: Number, default: 0 },
    damagedCans: { type: Number, default: 0 },
    lostCans: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Business = mongoose.models.Business || mongoose.model("Business", BusinessSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);
const BusinessSettings =
  mongoose.models.BusinessSettings ||
  mongoose.model("BusinessSettings", BusinessSettingsSchema);
const Inventory =
  mongoose.models.Inventory || mongoose.model("Inventory", InventorySchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    existing.passwordHash = passwordHash;
    existing.name = ADMIN_NAME;
    existing.role = "admin";
    existing.isActive = true;
    await existing.save();
    console.log("Admin already existed — password/name refreshed.");
    console.log(`Email:    ${ADMIN_EMAIL}`);
    console.log(`Password: ${ADMIN_PASSWORD}`);
    await mongoose.disconnect();
    return;
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const [business] = await Business.create(
      [
        {
          name: BUSINESS_NAME,
          email: ADMIN_EMAIL,
          currency: "PKR",
          isActive: true,
        },
      ],
      { session }
    );

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.create(
      [
        {
          businessId: business._id,
          name: ADMIN_NAME,
          email: ADMIN_EMAIL,
          passwordHash,
          role: "admin",
          isActive: true,
        },
      ],
      { session }
    );

    await BusinessSettings.create(
      [
        {
          businessId: business._id,
          defaultSellingPricePerCan: Types.Decimal128.fromString("100.00"),
          defaultCostPerCan: Types.Decimal128.fromString("60.00"),
        },
      ],
      { session }
    );

    await Inventory.create([{ businessId: business._id }], { session });

    await session.commitTransaction();
    console.log("Admin created successfully.");
    console.log(`Business: ${BUSINESS_NAME}`);
    console.log(`Email:    ${ADMIN_EMAIL}`);
    console.log(`Password: ${ADMIN_PASSWORD}`);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
