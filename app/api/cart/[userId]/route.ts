import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET(req: Request, context: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await context.params; 
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
    const cart = store.getCart(userId);
    return NextResponse.json({ cart });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

