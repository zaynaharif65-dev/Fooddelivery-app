import Link from "next/link";
import { Clock, Star, Truck } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Restaurant } from "@/types/database";

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        {restaurant.image_url ? (
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            No image
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
              restaurant.is_open
                ? "bg-[#111111] text-white"
                : "bg-white/95 text-neutral-700"
            }`}
          >
            {restaurant.is_open ? "Open" : "Closed"}
          </span>
        </div>
        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#111111] shadow-xs">
          <Star className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
          <span>{restaurant.rating.toFixed(1)}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#111111] group-hover:underline">
            {restaurant.name}
          </h3>
          <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
            {restaurant.cuisine_type}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
          {restaurant.description}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-600">
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="h-3.5 w-3.5 text-neutral-500" />
            {restaurant.delivery_time_est}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#111111] tabular-nums">
            <Truck className="h-3.5 w-3.5 text-neutral-500" />
            {restaurant.delivery_fee === 0
              ? "Free delivery"
              : `${formatPrice(restaurant.delivery_fee)} delivery`}
          </span>
        </div>
      </div>
    </Link>
  );
}
