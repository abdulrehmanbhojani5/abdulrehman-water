import mongoose from "mongoose";
import { AuditLog } from "@/models/AuditLog";

export async function writeAuditLog(params: {
  businessId: string | mongoose.Types.ObjectId;
  userId?: string | mongoose.Types.ObjectId;
  action: string;
  entityType: string;
  entityId?: string | mongoose.Types.ObjectId;
  details?: Record<string, unknown>;
  session?: mongoose.ClientSession;
}) {
  const doc = {
    businessId: params.businessId,
    userId: params.userId,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    details: params.details,
  };

  if (params.session) {
    await AuditLog.create([doc], { session: params.session });
  } else {
    await AuditLog.create(doc);
  }
}
