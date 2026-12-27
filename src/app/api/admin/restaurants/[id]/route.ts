import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteRestaurant, updateRestaurant } from "@/lib/db";
import { restaurantSchema } from "@/lib/validators";

async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized", status: 401 as const };
  if (user.role !== "admin") return { error: "Forbidden", status: 403 as const };
  return { user };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi();
  if ("error" in gate) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = restaurantSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid restaurant fields." },
        { status: 400 }
      );
    }

    const restaurant = await updateRestaurant(id, parsed.data);
    return NextResponse.json({ restaurant });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update restaurant." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi();
  if ("error" in gate) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const { id } = await context.params;
    await deleteRestaurant(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete restaurant." },
      { status: 400 }
    );
  }
}
