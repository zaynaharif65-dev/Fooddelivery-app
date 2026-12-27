"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { FoodLogo } from "@/components/brand/FoodLogo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";
  const resetSuccess = searchParams.get("reset") === "success";
  const urlError = searchParams.get("error") || "";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(urlError);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }
      toast.success(`Welcome back, ${data.user.full_name || "friend"}!`);
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <FoodLogo variant="badge" size="md" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111111]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Log in to place orders and track your deliveries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {resetSuccess && !error && (
            <div className="rounded-xl border border-neutral-300 bg-neutral-100 px-3.5 py-2.5 text-xs font-medium text-[#111111]">
              Your password has been updated. You can now log in with your new
              password.
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
              Email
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

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-neutral-600 underline-offset-2 hover:text-[#111111] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-neutral-600">
          <p className="font-semibold text-[#111111]">Demo Accounts (Local Mode)</p>
          <p className="mt-1">Customer: <code className="font-mono">demo@food.local</code> / <code className="font-mono">Customer123!</code></p>
          <p>Admin: <code className="font-mono">admin@food.local</code> / <code className="font-mono">Admin123!</code></p>
        </div>

        <p className="mt-5 text-center text-sm text-neutral-600">
          New to FOoD?{" "}
          <Link
            href={nextUrl !== "/" ? `/signup?next=${encodeURIComponent(nextUrl)}` : "/signup"}
            className="font-semibold text-[#111111] underline-offset-2 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-neutral-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
