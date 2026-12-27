import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/site-url";
import { forgotPasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Password reset emails require Supabase to be configured. Please set your Supabase environment variables.",
        },
        { status: 400 }
      );
    }

    const siteUrl = getSiteUrl(request);
    const redirectTo = `${siteUrl}/auth/callback?next=/reset-password`;

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email.trim().toLowerCase(),
      { redirectTo }
    );

    if (error) {
      return NextResponse.json(
        { error: error.message || "Could not send password reset email." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email, a password reset link has been sent. Please check your inbox.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
