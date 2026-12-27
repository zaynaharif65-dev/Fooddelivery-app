import { NextResponse } from "next/server";
import { getCurrentUser, updateUserProfile } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data." },
        { status: 400 }
      );
    }

    const { user, error } = await updateUserProfile(current.id, parsed.data);
    if (error || !user) {
      return NextResponse.json(
        { error: error || "Update failed." },
        { status: 400 }
      );
    }
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
