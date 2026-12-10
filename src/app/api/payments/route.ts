import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listPayments, createPayment } from "@/services/payment.service";
import { paymentSchema } from "@/validations";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const payments = await listPayments(session.user.businessId, {
    customerId: searchParams.get("customerId") ?? undefined,
  });

  return NextResponse.json({ data: payments });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const payment = await createPayment(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    return NextResponse.json({ data: payment }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 400 }
    );
  }
}
