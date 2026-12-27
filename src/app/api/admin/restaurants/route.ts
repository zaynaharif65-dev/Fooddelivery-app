import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createRestaurant, getRestaurants } from "@/lib/db";
import { restaurantSchema } from "@/lib/validators";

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
  const restaurants = await getRestaurants();
  return NextResponse.json({ restaurants });
}

export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const body = await request.json();
    const parsed = restaurantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid restaurant fields." },
        { status: 400 }
      );
    }

    const restaurant = await createRestaurant({
      ...parsed.data,
      slug: parsed.data.slug || "",
      description: parsed.data.description || "",
      phone: parsed.data.phone || "",
      image_url: parsed.data.image_url || "",
    });
    return NextResponse.json({ restaurant }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create restaurant." },
      { status: 400 }
    );
  }
}
