import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/db";
import { formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  const orders = await getOrdersForUser(user.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-extrabold text-[#111111]">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          View your order history and track active deliveries.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-neutral-400" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#111111]">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Once you place an order, it will appear here for tracking.
          </p>
          <Link
            href="/restaurants"
            className="mt-5 inline-block rounded-full bg-[#111111] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Explore Restaurants
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            return (
              <Link
                key={order.id}
                href={`/orders/${order.order_code}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs transition hover:border-neutral-400 hover:shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-base font-extrabold text-[#111111]">
                      {order.order_code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-neutral-700">
                    {order.restaurant_name_snapshot} · {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {formatDateTime(order.created_at)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-display text-base font-extrabold text-[#111111] tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-neutral-400" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
