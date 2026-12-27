"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/useCartStore";

export function ReplaceCartModal() {
  const pendingSwitch = useCartStore((s) => s.pendingSwitch);
  const currentRestaurant = useCartStore((s) => s.restaurant);
  const confirmReplaceCart = useCartStore((s) => s.confirmReplaceCart);
  const cancelReplaceCart = useCartStore((s) => s.cancelReplaceCart);

  if (!pendingSwitch) return null;

  function handleConfirm() {
    const itemName = pendingSwitch?.item.name;
    confirmReplaceCart();
    toast.success(`Started a new cart with ${itemName}`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="replace-cart-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-[#111111]">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <h2
          id="replace-cart-title"
          className="font-display text-lg font-bold text-[#111111]"
        >
          Start a new cart?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
          Your cart currently contains items from{" "}
          <span className="font-semibold text-[#111111]">
            {currentRestaurant?.name}
          </span>
          . Adding{" "}
          <span className="font-semibold text-[#111111]">
            {pendingSwitch.item.name}
          </span>{" "}
          from{" "}
          <span className="font-semibold text-[#111111]">
            {pendingSwitch.restaurant.name}
          </span>{" "}
          will clear your existing cart.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={cancelReplaceCart}
            className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-neutral-100"
          >
            Keep Current Cart
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-xl bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Clear &amp; Add Item
          </button>
        </div>
      </div>
    </div>
  );
}
