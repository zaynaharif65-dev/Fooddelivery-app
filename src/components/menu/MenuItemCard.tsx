"use client";

import React from "react";
import Link from "next/link";
import { Plus, Minus, Flame } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import { useCartStore, type CartRestaurantMeta } from "@/store/useCartStore";
import type { MenuItem } from "@/types/database";

interface MenuItemCardProps {
  item: MenuItem;
  restaurant: CartRestaurantMeta & { is_open: boolean };
  showRestaurantLink?: boolean;
}

export function MenuItemCard({
  item,
  restaurant,
  showRestaurantLink = false,
}: MenuItemCardProps) {
  const items = useCartStore((s) => s.items);
  const cartRestaurant = useCartStore((s) => s.restaurant);
  const addItem = useCartStore((s) => s.addItem);
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);

  const inCart =
    cartRestaurant?.id === restaurant.id
      ? items.find((i) => i.menu_item_id === item.id)
      : undefined;

  const canOrder = item.is_available && restaurant.is_open;

  function handleAdd() {
    if (!canOrder) return;
    const result = addItem(
      {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        delivery_fee: restaurant.delivery_fee,
      },
      {
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        image_url: item.image_url,
      }
    );
    if (result === "added") {
      toast.success(`Added ${item.name} to cart`);
    }
  }

  return (
    <div className="group flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs transition hover:border-neutral-300 hover:shadow-md sm:flex-row">
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-[#111111]">
              {item.name}
            </h3>
            {item.is_popular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-[#111111]">
                <Flame className="h-3 w-3" />
                Popular
              </span>
            )}
            {!item.is_available && (
              <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-600">
                Unavailable
              </span>
            )}
          </div>

          {showRestaurantLink && item.restaurant_name && (
            <Link
              href={`/restaurants/${restaurant.slug}`}
              className="mt-0.5 inline-block text-xs font-medium text-neutral-500 underline-offset-2 hover:text-[#111111] hover:underline"
            >
              {item.restaurant_name}
            </Link>
          )}

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-base font-extrabold text-[#111111] tabular-nums">
            {formatPrice(item.price)}
          </span>

          {inCart ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-2 py-1 text-white">
              <button
                type="button"
                onClick={() => decrementItem(item.id)}
                aria-label={`Decrease quantity of ${item.name}`}
                className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-neutral-800"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-4 text-center text-xs font-bold tabular-nums">
                {inCart.quantity}
              </span>
              <button
                type="button"
                onClick={() => incrementItem(item.id)}
                aria-label={`Increase quantity of ${item.name}`}
                className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-neutral-800"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canOrder}
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <Plus className="h-3.5 w-3.5" />
              {!restaurant.is_open
                ? "Closed"
                : !item.is_available
                ? "Sold out"
                : "Add"}
            </button>
          )}
        </div>
      </div>

      {item.image_url && (
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-28">
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}
    </div>
  );
}
