import Link from "next/link";
import { Search } from "lucide-react";
import { getCategories, getMenuItems, getRestaurants } from "@/lib/db";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { MenuItemCard } from "@/components/menu/MenuItemCard";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cuisine?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const cuisine = params.cuisine?.trim() ?? "all";

  const [categories, restaurants, matchingItems] = await Promise.all([
    getCategories(),
    getRestaurants({ search: q, cuisine }),
    q ? getMenuItems({ search: q }) : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#111111]">
            All Restaurants
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Browse local kitchens and order fresh meals with Cash on Delivery.
          </p>
        </div>

        <form
          action="/restaurants"
          method="GET"
          className="flex w-full max-w-md items-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-1.5 focus-within:border-[#111111]"
        >
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search restaurants or dishes..."
            className="w-full bg-transparent py-1.5 text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none"
          />
          {cuisine !== "all" && (
            <input type="hidden" name="cuisine" value={cuisine} />
          )}
          <button
            type="submit"
            className="rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
          >
            Go
          </button>
        </form>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href={q ? `/restaurants?q=${encodeURIComponent(q)}` : "/restaurants"}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            cuisine === "all"
              ? "bg-[#111111] text-white"
              : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#111111]"
          }`}
        >
          All
        </Link>
        {categories.map((cat) => {
          const active = cuisine.toLowerCase() === cat.name.toLowerCase();
          const href = q
            ? `/restaurants?cuisine=${encodeURIComponent(cat.name)}&q=${encodeURIComponent(q)}`
            : `/restaurants?cuisine=${encodeURIComponent(cat.name)}`;
          return (
            <Link
              key={cat.id}
              href={href}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#111111] text-white"
                  : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#111111]"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {/* Restaurants Grid */}
      <div className="mt-8">
        {restaurants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
            <p className="font-display text-base font-bold text-[#111111]">
              No restaurants matched your filters
            </p>
            <p className="mt-1 text-sm text-neutral-600">
              Try clearing your search or selecting another category.
            </p>
            <Link
              href="/restaurants"
              className="mt-4 inline-block rounded-full bg-[#111111] px-5 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </div>

      {/* Matching Dishes when searching */}
      {q && matchingItems.length > 0 && (
        <div className="mt-12 border-t border-neutral-200 pt-10">
          <h2 className="font-display text-xl font-bold text-[#111111]">
            Dishes matching &ldquo;{q}&rdquo;
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {matchingItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                showRestaurantLink
                restaurant={{
                  id: item.restaurant_id,
                  name: item.restaurant_name ?? "Restaurant",
                  slug: item.restaurant_slug ?? "",
                  delivery_fee: item.restaurant_delivery_fee ?? 0,
                  is_open: item.restaurant_is_open ?? true,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
