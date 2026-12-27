import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createVerifiedOrder, getOrdersForUser } from "@/lib/db";
import { checkoutSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const orders = await getOrdersForUser(user.id);
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to place your order." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const order = await createVerifiedOrder({
      userId: user.id,
      restaurantId: parsed.data.restaurant_id,
      customerName: parsed.data.customer_name,
      customerPhone: parsed.data.customer_phone,
      deliveryAddress: parsed.data.delivery_address,
      deliveryNotes: parsed.data.delivery_notes ?? "",
      items: parsed.data.items,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not place order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
