"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { FoodLogo } from "@/components/brand/FoodLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [sent, setSent] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send password reset email.");
        setLoading(false);
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <FoodLogo variant="badge" size="md" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111111]">
            Forgot your password?
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Enter your registered email and we&apos;ll send you a reset link.
          </p>
        </div>

        {sent ? (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-[#111111]">
              <MailCheck className="h-6 w-6" />
            </div>
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
              A password reset link has been sent to{" "}
              <span className="font-semibold text-[#111111]">{email}</span> if an
              account exists for that address. Open the email and click the link
              to choose a new password.
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] underline-offset-2 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Log in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {loading ? "Sending link..." : "Send Reset Link"}
            </button>

            <p className="pt-2 text-center text-sm text-neutral-600">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 font-semibold text-[#111111] underline-offset-2 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
