import Link from "next/link";
import { ArrowRight, Search, ShoppingBag, Banknote, Utensils } from "lucide-react";
import { getCategories, getMenuItems, getRestaurants } from "@/lib/db";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { MenuItemCard } from "@/components/menu/MenuItemCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, featuredRestaurants, popularItems] = await Promise.all([
    getCategories(),
    getRestaurants({ featured: true }),
    getMenuItems({ popularOnly: true }),
  ]);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#111111]" />
              Cash on Delivery across local favorites
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#111111] sm:text-5xl lg:text-6xl">
              Crave it. Tap it.
              <span className="block text-neutral-500">Delivered with FOoD.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-neutral-600">
              Explore top local kitchens, browse full menus with crystal-clear
              pricing, and place your order in seconds—pay with Cash on Delivery
              when it arrives.
            </p>

            {/* Global Search Bar */}
            <form
              action="/restaurants"
              method="GET"
              className="flex max-w-xl items-center gap-2 rounded-2xl border border-neutral-300 bg-white p-2 shadow-sm focus-within:border-[#111111]"
            >
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-neutral-400" />
              <input
                type="search"
                name="q"
                placeholder="Search restaurants, burgers, pizza, ramen..."
                className="w-full bg-transparent px-2 py-2 text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Search
              </button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-[#111111] shadow-xl">
              <img
                src="https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Signature dishes on FOoD"
                className="aspect-[4/3] w-full object-cover opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Featured Kitchen
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  Bamboo Burger Co. &amp; 5+ More
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#111111]">
            Browse by Category
          </h2>
          <Link
            href="/restaurants"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#111111] hover:underline"
          >
            All restaurants <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/restaurants?cuisine=${encodeURIComponent(cat.name)}`}
              className="rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#111111]">
              Featured Restaurants
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Hand-picked local spots ready to deliver.
            </p>
          </div>
          <Link
            href="/restaurants"
            className="hidden items-center gap-1 text-sm font-semibold text-[#111111] hover:underline sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredRestaurants.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
            No featured restaurants yet.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Dishes */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#111111]">
            Popular Dishes Right Now
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Add your favorites straight to your cart.
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {popularItems.slice(0, 6).map((item) => (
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
      </section>

      {/* 3-Step How It Works */}
      <section className="border-t border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-center font-display text-2xl font-extrabold text-[#111111]">
            How FOoD Works
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <Utensils className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#111111]">
                1. Pick a Restaurant
              </h3>
              <p className="mt-1.5 text-sm text-neutral-600">
                Browse menus, search specific dishes, and compare delivery times.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#111111]">
                2. Build Your Cart
              </h3>
              <p className="mt-1.5 text-sm text-neutral-600">
                Adjust quantities effortlessly with automatic subtotal and total
                calculation.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                <Banknote className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-[#111111]">
                3. Pay Cash on Delivery
              </h3>
              <p className="mt-1.5 text-sm text-neutral-600">
                Receive your unique order number and track status until it
                reaches your door.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
