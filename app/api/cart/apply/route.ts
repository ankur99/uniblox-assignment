// app/api/cart/apply/route.ts
import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, discountCode } = body;
    if (!userId || !discountCode) {
      return NextResponse.json({ error: "userId and discountCode required" }, { status: 400 });
    }

    const cart = store.getCart(userId);
    if (!cart.items.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const subtotal = cart.items.reduce((s, it) => s + it.price * it.qty, 0);
    const codeObj = store.discountCodes.find((c) => c.code === discountCode);

    if (!codeObj) return NextResponse.json({ error: "Invalid discount code" }, { status: 400 });
    if (!codeObj.active || codeObj.used) return NextResponse.json({ error: "Discount code not available" }, { status: 400 });

    const discountApplied = Math.round((subtotal * codeObj.percent) / 100);
    const totalAfterDiscount = subtotal - discountApplied;

    return NextResponse.json({
      subtotal,
      discountApplied,
      totalAfterDiscount,
      code: codeObj.code,
      percent: codeObj.percent,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
