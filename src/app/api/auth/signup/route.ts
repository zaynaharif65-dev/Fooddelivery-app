import { NextResponse } from "next/server";
import { signUpUser } from "@/lib/auth";
import { getSiteUrl } from "@/lib/supabase/site-url";
import { signupSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const emailRedirectTo = `${getSiteUrl(request)}/auth/callback?next=/`;
    const { user, error } = await signUpUser({
      ...parsed.data,
      emailRedirectTo,
    });
    if (error || !user) {
      return NextResponse.json(
        { error: error || "Could not create account." },
        { status: 400 }
      );
    }

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 }
    );
  }
}
