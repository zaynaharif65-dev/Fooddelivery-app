"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { FoodLogo } from "@/components/brand/FoodLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/validators";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const urlMessage = searchParams.get("message");

  const [checkingSession, setCheckingSession] = React.useState(true);
  const [hasSession, setHasSession] = React.useState(false);
  const [linkError, setLinkError] = React.useState(
    urlError
      ? urlMessage || "This password reset link is invalid, expired, or has already been used."
      : ""
  );

  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [updated, setUpdated] = React.useState(false);

  React.useEffect(() => {
    if (urlError) {
      setCheckingSession(false);
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      setLinkError("Password reset requires Supabase authentication to be configured.");
      setCheckingSession(false);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    let active = true;

    async function verifyRecoverySession() {
      try {
        // Handle implicit hash fragments (#access_token=...&refresh_token=...&type=recovery)
        // in case Supabase redirects without PKCE ?code= query params.
        if (typeof window !== "undefined" && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.slice(1));
          const hashError = hashParams.get("error_description") || hashParams.get("error");
          if (hashError) {
            if (active) {
              setLinkError(hashError);
              setCheckingSession(false);
            }
            return;
          }

          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");
          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            // Remove sensitive tokens from the URL bar
            window.history.replaceState(null, "", window.location.pathname);
            if (!active) return;
            if (error) {
              setLinkError(
                "This password reset link is invalid, expired, or has already been used."
              );
              setCheckingSession(false);
              return;
            }
            setHasSession(true);
            setCheckingSession(false);
            return;
          }
        }

        // Standard PKCE flow: /auth/callback already exchanged ?code= into cookies
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;
        if (user) {
          setHasSession(true);
        } else {
          setLinkError(
            "This password reset link is invalid, expired, or has already been used."
          );
        }
      } catch {
        if (active) {
          setLinkError("Unable to verify your recovery link. Please request a new one.");
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) {
        setHasSession(true);
        setLinkError("");
        setCheckingSession(false);
      }
    });

    verifyRecoverySession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [urlError]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || "Please check your password.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        setFormError(error.message || "Could not update your password.");
        setSubmitting(false);
        return;
      }

      // Sign out the temporary recovery session so the user signs in cleanly with their new password
      await supabase.auth.signOut();
      setUpdated(true);
      toast.success("Password updated! Please log in with your new password.");

      setTimeout(() => {
        router.push("/login?reset=success");
        router.refresh();
      }, 1500);
    } catch {
      setFormError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <FoodLogo variant="badge" size="md" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111111]">
            Reset your password
          </h1>
        </div>

        {checkingSession ? (
          <p className="mt-6 text-center text-sm text-neutral-500">
            Verifying your reset link...
          </p>
        ) : updated ? (
          <div className="mt-6 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-[#111111]">
              Your password has been updated successfully. Redirecting you to
              login...
            </p>
            <Link
              href="/login?reset=success"
              className="inline-block rounded-xl bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Go to Log in
            </Link>
          </div>
        ) : !hasSession || linkError ? (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <p className="text-sm text-neutral-700">
              {linkError ||
                "This password reset link is invalid, expired, or has already been used."}
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/forgot-password"
                className="w-full rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Request a New Reset Link
              </Link>
              <Link
                href="/login"
                className="py-2 text-sm font-semibold text-neutral-600 hover:text-[#111111]"
              >
                Back to Log in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="text-center text-sm text-neutral-600">
              Enter your new password below.
            </p>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? "Updating password..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-neutral-500">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
