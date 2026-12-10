import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listDeliveries, createDelivery } from "@/services/delivery.service";
import { deliverySchema } from "@/validations";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const deliveries = await listDeliveries(session.user.businessId, {
    customerId: searchParams.get("customerId") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
  });

  return NextResponse.json({ data: deliveries });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = deliverySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const delivery = await createDelivery(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    return NextResponse.json({ data: delivery }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 400 }
    );
  }
}
