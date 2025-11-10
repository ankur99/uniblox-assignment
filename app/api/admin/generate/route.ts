import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function POST() {
  try {
    if (!store.eligibleToGenerate()) {
      return NextResponse.json(
        { error: "Not eligible to generate a discount code or active code exists" },
        { status: 400 }
      );
    }
    const code = store.createDiscountCode();
    return NextResponse.json({ code });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
