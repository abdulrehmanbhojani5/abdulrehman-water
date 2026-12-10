import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

export async function GET() {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        {
          ok: false,
          database: "unconfigured",
          message: "MONGODB_URI is not set",
        },
        { status: 503 }
      );
    }

    await connectDB();
    const state = mongoose.connection.readyState;
    // 1 = connected
    return NextResponse.json({
      ok: state === 1,
      database: state === 1 ? "connected" : "not-ready",
      readyState: state,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        message: error instanceof Error ? error.message : "Connection failed",
      },
      { status: 503 }
    );
  }
}
