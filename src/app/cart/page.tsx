"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { useCartStore, selectCartCounts } from "@/store/useCartStore";

export default function CartPage() {
  const restaurant = useCartStore((s) => s.restaurant);
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const { itemCount, subtotal, deliveryFee, total } = selectCartCounts(
    items,
    restaurant?.delivery_fee ?? 0
  );

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-neutral-500">
        Loading your cart...
      </div>
    );
  }

  if (itemCount === 0 || !restaurant) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-[#111111]">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111111]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Explore our restaurants and add your favorite dishes to get started.
        </p>
        <Link
          href="/restaurants"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Browse Restaurants <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#111111]">
            Your Cart
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Ordering from{" "}
            <Link
              href={`/restaurants/${restaurant.slug}`}
              className="font-semibold text-[#111111] underline-offset-2 hover:underline"
            >
              {restaurant.name}
            </Link>
          </p>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-neutral-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.menu_item_id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center gap-4">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover bg-neutral-100"
                  />
                )}
                <div>
                  <h3 className="font-display text-sm font-bold text-[#111111] sm:text-base">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-500 tabular-nums">
                    {formatPrice(item.price)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-neutral-50 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => decrementItem(item.menu_item_id)}
                    aria-label="Decrease quantity"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#111111] transition hover:bg-neutral-200"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => incrementItem(item.menu_item_id)}
                    aria-label="Increase quantity"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#111111] transition hover:bg-neutral-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="min-w-[78px] text-right font-display text-sm font-bold text-[#111111] tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>

                <button
                  type="button"
                  onClick={() => removeItem(item.menu_item_id)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Order Summary
            </h2>

            <div className="mt-4 space-y-2.5 border-b border-neutral-200 pb-4 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Delivery Fee</span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {formatPrice(deliveryFee)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-between font-display text-lg font-extrabold text-[#111111]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>

            <p className="mt-2 text-xs text-neutral-500">
              Payment method: <span className="font-semibold text-[#111111]">Cash on Delivery</span>
            </p>

            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
