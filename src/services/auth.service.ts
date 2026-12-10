import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business } from "@/models/Business";
import { BusinessSettings } from "@/models/BusinessSettings";
import { Inventory } from "@/models/Inventory";
import { toDecimal128 } from "@/lib/money";
import { writeAuditLog } from "@/services/audit.service";
import type { z } from "zod";
import type { registerSchema } from "@/validations";

type RegisterInput = z.infer<typeof registerSchema>;

export async function registerBusinessAdmin(input: RegisterInput) {
  await connectDB();

  const existing = await User.findOne({
    email: input.email.toLowerCase(),
  }).lean();
  if (existing) {
    throw new Error("An account with this email already exists");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [business] = await Business.create(
      [
        {
          name: input.businessName,
          phone: input.phone ?? "",
          email: input.email.toLowerCase(),
        },
      ],
      { session }
    );

    const passwordHash = await bcrypt.hash(input.password, 12);

    const [user] = await User.create(
      [
        {
          businessId: business._id,
          name: input.name,
          email: input.email.toLowerCase(),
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
          defaultSellingPricePerCan: toDecimal128("100.00"),
          defaultCostPerCan: toDecimal128("60.00"),
          currency: "PKR",
          businessPhone: input.phone ?? "",
        },
      ],
      { session }
    );

    await Inventory.create(
      [
        {
          businessId: business._id,
          totalCansOwned: 0,
          filledCansAvailable: 0,
          emptyCansAvailable: 0,
          cansWithCustomers: 0,
          damagedCans: 0,
          lostCans: 0,
        },
      ],
      { session }
    );

    await writeAuditLog({
      businessId: business._id,
      userId: user._id,
      action: "auth.register",
      entityType: "User",
      entityId: user._id,
      details: { email: user.email, businessName: business.name },
      session,
    });

    await session.commitTransaction();

    return {
      userId: user._id.toString(),
      businessId: business._id.toString(),
      email: user.email,
      name: user.name,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
