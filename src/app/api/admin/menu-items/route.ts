import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createMenuItem, getMenuItems } from "@/lib/db";
import { menuItemSchema } from "@/lib/validators";

async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized", status: 401 as const };
  if (user.role !== "admin") return { error: "Forbidden", status: 403 as const };
  return { user };
}

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }
  const items = await getMenuItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const body = await request.json();
    const parsed = menuItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid menu item fields." },
        { status: 400 }
      );
    }

    const item = await createMenuItem({
      restaurant_id: parsed.data.restaurant_id,
      category_id: parsed.data.category_id || null,
      name: parsed.data.name,
      description: parsed.data.description || "",
      price: parsed.data.price,
      image_url: parsed.data.image_url || "",
      is_available: parsed.data.is_available,
      is_popular: parsed.data.is_popular,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create menu item." },
      { status: 400 }
    );
  }
}
