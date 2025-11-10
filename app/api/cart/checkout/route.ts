import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json();
  const { userId, discountCode } = body;

  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  try {
    const { order, generatedCoupon } = store.checkout(userId, discountCode);
    return NextResponse.json({ order, generatedCoupon });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
