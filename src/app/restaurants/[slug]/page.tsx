import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, Phone, Star, Truck } from "lucide-react";
import { getCategories, getMenuItems, getRestaurantBySlug } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { RestaurantMenuClient } from "@/components/menu/RestaurantMenuClient";

export const dynamic = "force-dynamic";

export default async function RestaurantDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }

  const [menuItems, categories] = await Promise.all([
    getMenuItems({ restaurantId: restaurant.id }),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 lg:pb-12">
      <Link
        href="/restaurants"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 transition hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Restaurants
      </Link>

      {/* Restaurant Header Card */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="grid md:grid-cols-12">
          <div className="relative aspect-[16/10] bg-neutral-100 md:col-span-5 md:aspect-auto">
            {restaurant.image_url ? (
              <img
                src={restaurant.image_url}
                alt={restaurant.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                No image
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    restaurant.is_open
                      ? "bg-[#111111] text-white"
                      : "bg-neutral-200 text-neutral-700"
                  }`}
                >
                  {restaurant.is_open ? "Open Now" : "Currently Closed"}
                </span>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
                  {restaurant.cuisine_type}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-xs font-bold text-[#111111]">
                  <Star className="h-3.5 w-3.5 fill-[#111111]" />
                  {restaurant.rating.toFixed(1)}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111111]">
                {restaurant.name}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {restaurant.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-neutral-100 pt-4 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-neutral-400" />
                {restaurant.delivery_time_est}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111] tabular-nums">
                <Truck className="h-4 w-4 text-neutral-400" />
                {restaurant.delivery_fee === 0
                  ? "Free Delivery"
                  : `${formatPrice(restaurant.delivery_fee)} Delivery Fee`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-neutral-400" />
                {restaurant.address}
              </span>
              {restaurant.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-neutral-400" />
                  {restaurant.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <RestaurantMenuClient
        restaurant={restaurant}
        items={menuItems}
        categories={categories}
      />
    </div>
  );
}
