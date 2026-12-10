import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listCustomers, createCustomer } from "@/services/customer.service";
import { customerSchema } from "@/validations";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const customers = await listCustomers(session.user.businessId, {
    search: searchParams.get("search") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    area: searchParams.get("area") ?? undefined,
  });

  return NextResponse.json({ data: customers });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.businessId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = customerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const customer = await createCustomer(
      session.user.businessId,
      session.user.id,
      parsed.data
    );
    return NextResponse.json({ data: customer }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 400 }
    );
  }
}
