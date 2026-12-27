"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, CheckCircle2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import { useCartStore, selectCartCounts } from "@/store/useCartStore";
import type { Profile } from "@/types/database";

export function CheckoutClient({ user }: { user: Profile }) {
  const router = useRouter();
  const restaurant = useCartStore((s) => s.restaurant);
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);

  const [customerName, setCustomerName] = React.useState(user.full_name);
  const [customerPhone, setCustomerPhone] = React.useState(user.phone);
  const [deliveryAddress, setDeliveryAddress] = React.useState(
    user.default_address
  );
  const [deliveryNotes, setDeliveryNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  const { itemCount, subtotal, deliveryFee, total } = selectCartCounts(
    items,
    restaurant?.delivery_fee ?? 0
  );

  if (!hasHydrated) {
    return (
      <div className="py-16 text-center text-sm text-neutral-500">
        Preparing checkout...
      </div>
    );
  }

  if (itemCount === 0 || !restaurant) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
          <ShoppingBag className="h-6 w-6 text-[#111111]" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#111111]">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Add dishes from a restaurant before checking out.
        </p>
        <Link
          href="/restaurants"
          className="mt-5 inline-block rounded-full bg-[#111111] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Browse Restaurants
        </Link>
      </div>
    );
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurant.id,
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_address: deliveryAddress,
          delivery_notes: deliveryNotes,
          payment_method: "COD",
          items: items.map((i) => ({
            menu_item_id: i.menu_item_id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      toast.success(`Order ${data.order.order_code} placed!`);
      router.push(`/orders/confirmation/${data.order.order_code}`);
    } catch {
      setError("Network error while placing your order. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-12">
      {/* Left: Delivery Details & COD */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Delivery Details
          </h2>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Amina Khan"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                minLength={7}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Delivery Address *
              </label>
              <textarea
                rows={3}
                required
                minLength={8}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House / Apt #, Street, Area, City"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="e.g., Ring bell twice, leave at gate"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Payment Method
          </h2>
          <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-[#111111] bg-neutral-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <Banknote className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#111111]">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-neutral-600">
                  Pay in cash when your order arrives at your door.
                </p>
              </div>
            </div>
            <CheckCircle2 className="h-5 w-5 text-[#111111]" />
          </div>
        </div>
      </div>

      {/* Right: Order Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Order Summary
          </h2>
          <p className="mt-0.5 text-xs text-neutral-600">
            From <span className="font-semibold text-[#111111]">{restaurant.name}</span>
          </p>

          <ul className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200 py-2">
            {items.map((item) => (
              <li
                key={item.menu_item_id}
                className="flex items-center justify-between gap-2 py-2.5 text-sm"
              >
                <span className="text-neutral-700">
                  <span className="font-semibold text-[#111111]">
                    {item.quantity}×
                  </span>{" "}
                  {item.name}
                </span>
                <span className="font-semibold text-[#111111] tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Delivery Fee</span>
              <span className="tabular-nums">{formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-3 font-display text-lg font-extrabold text-[#111111]">
              <span>Total (COD)</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-[#111111] py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {submitting ? "Placing Order..." : `Place Order · ${formatPrice(total)}`}
          </button>
        </div>
      </div>
    </form>
  );
}
