import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json();
  const { userId, item } = body;

  if (!userId || !item) {
    return NextResponse.json({ error: "userId and item required" }, { status: 400 });
  }

  try {
    const cart = store.addItemToCart(userId, item);
    return NextResponse.json({ cart });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
