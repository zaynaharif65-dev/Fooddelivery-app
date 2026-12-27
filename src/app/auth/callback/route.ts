import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/supabase/site-url";

/**
 * Handles Supabase Auth email redirects for:
 * - Password recovery (/auth/callback?next=/reset-password&code=... or &token_hash=...&type=recovery)
 * - Email confirmation (/auth/callback?code=... or &token_hash=...&type=signup|email)
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const errorParam = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");

  const defaultNext = type === "recovery" ? "/reset-password" : "/";
  const nextPath = getSafeRedirectPath(url.searchParams.get("next"), defaultNext);

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/login", url.origin));
  }

  // Handle explicit errors sent back by Supabase (e.g., expired or already-used link)
  if (errorParam) {
    if (nextPath.startsWith("/reset-password") || type === "recovery") {
      const target = new URL("/reset-password", url.origin);
      target.searchParams.set("error", "invalid_or_expired");
      if (errorDescription) target.searchParams.set("message", errorDescription);
      return NextResponse.redirect(target);
    }
    const target = new URL("/login", url.origin);
    target.searchParams.set("error", errorDescription || "Authentication link is invalid or expired.");
    return NextResponse.redirect(target);
  }

  const supabase = await createSupabaseServerClient();

  // 1. PKCE flow (?code=...)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, url.origin));
    }

    if (nextPath.startsWith("/reset-password") || type === "recovery") {
      const target = new URL("/reset-password", url.origin);
      target.searchParams.set("error", "invalid_or_expired");
      return NextResponse.redirect(target);
    }

    const target = new URL("/login", url.origin);
    target.searchParams.set("error", "Confirmation link is invalid or has expired.");
    return NextResponse.redirect(target);
  }

  // 2. Token-hash OTP flow (?token_hash=...&type=...)
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, url.origin));
    }

    if (nextPath.startsWith("/reset-password") || type === "recovery") {
      const target = new URL("/reset-password", url.origin);
      target.searchParams.set("error", "invalid_or_expired");
      return NextResponse.redirect(target);
    }

    const target = new URL("/login", url.origin);
    target.searchParams.set("error", "Verification link is invalid or has expired.");
    return NextResponse.redirect(target);
  }

  // No code/token_hash on the query string.
  // If heading to /reset-password, let the client page check for an implicit hash fragment
  // (#access_token=...&type=recovery) or show the expired-link message gracefully.
  if (nextPath.startsWith("/reset-password")) {
    return NextResponse.redirect(new URL("/reset-password", url.origin));
  }

  return NextResponse.redirect(new URL("/login", url.origin));
}
