"use client";

import React from "react";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { useCartStore, selectCartCounts } from "@/store/useCartStore";
import type { Category, MenuItem, Restaurant } from "@/types/database";

interface RestaurantMenuClientProps {
  restaurant: Restaurant;
  items: MenuItem[];
  categories: Category[];
}

export function RestaurantMenuClient({
  restaurant,
  items,
  categories,
}: RestaurantMenuClientProps) {
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("all");

  const cartItems = useCartStore((s) => s.items);
  const cartRestaurant = useCartStore((s) => s.restaurant);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const isSameRestaurantCart = cartRestaurant?.id === restaurant.id;
  const activeCartItems = isSameRestaurantCart ? cartItems : [];
  const { itemCount, subtotal, deliveryFee, total } = selectCartCounts(
    activeCartItems,
    restaurant.delivery_fee
  );

  // Only show categories that exist in this restaurant's menu
  const usedCategoryIds = new Set(items.map((i) => i.category_id).filter(Boolean));
  const menuCategories = categories.filter((c) => usedCategoryIds.has(c.id));

  const filteredItems = items.filter((item) => {
    const matchesCat =
      selectedCategory === "all" || item.category_id === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-12">
      {/* Left: Menu Search, Tabs & Items */}
      <div className="lg:col-span-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search in ${restaurant.name}...`}
              className="w-full rounded-xl border border-neutral-300 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        {menuCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === "all"
                  ? "bg-[#111111] text-white"
                  : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#111111]"
              }`}
            >
              All ({items.length})
            </button>
            {menuCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? "bg-[#111111] text-white"
                    : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#111111]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Menu Items List */}
        <div className="mt-6 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center text-sm text-neutral-500">
              No dishes found matching your search.
            </div>
          ) : (
            filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                restaurant={{
                  id: restaurant.id,
                  name: restaurant.name,
                  slug: restaurant.slug,
                  delivery_fee: restaurant.delivery_fee,
                  is_open: restaurant.is_open,
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* Right: Desktop Sticky Mini-Cart */}
      <aside className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="font-display text-base font-bold text-[#111111]">
              Your Order
            </h2>
            <ShoppingBag className="h-4 w-4 text-neutral-500" />
          </div>

          {!hasHydrated || itemCount === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-neutral-600">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Add dishes from {restaurant.name} to get started.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-neutral-100 py-2">
                {activeCartItems.map((ci) => (
                  <li
                    key={ci.menu_item_id}
                    className="flex items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111111]">
                        {ci.quantity}× {ci.name}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-[#111111] tabular-nums">
                      {formatPrice(ci.price * ci.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1.5 border-t border-neutral-200 pt-3 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery fee</span>
                  <span className="tabular-nums">{formatPrice(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-1 font-display text-base font-extrabold text-[#111111]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>

              <Link
                href="/cart"
                className="mt-5 block w-full rounded-xl bg-[#111111] py-3 text-center text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Review Cart &amp; Checkout
              </Link>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Sticky Bottom Cart Bar */}
      {hasHydrated && itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 p-3 backdrop-blur-md lg:hidden">
          <Link
            href="/cart"
            className="mx-auto flex max-w-lg items-center justify-between rounded-xl bg-[#111111] px-4 py-3 text-white shadow-lg"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-bold tabular-nums">
                {itemCount}
              </span>
              View Cart
            </span>
            <span className="font-display text-sm font-bold tabular-nums">
              {formatPrice(total)}
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
