import Link from "next/link";
import { getAdminStats, getAllOrders } from "@/lib/db";
import { formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, orders] = await Promise.all([getAdminStats(), getAllOrders()]);

  const cards = [
    { label: "Total Orders", value: String(stats.totalOrders) },
    { label: "Pending Orders", value: String(stats.pendingOrders) },
    { label: "Gross Revenue (COD)", value: formatPrice(stats.totalRevenue) },
    { label: "Restaurants", value: String(stats.totalRestaurants) },
    { label: "Menu Items", value: String(stats.totalMenuItems) },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {c.label}
            </p>
            <p className="mt-2 font-display text-2xl font-extrabold text-[#111111] tabular-nums">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-[#111111] hover:underline"
          >
            Manage all orders →
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="mt-6 text-sm text-neutral-500">No orders yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Restaurant</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.slice(0, 6).map((o) => {
                  const meta = ORDER_STATUS_META[o.status];
                  return (
                    <tr key={o.id}>
                      <td className="py-3 pr-4 font-semibold text-[#111111]">
                        {o.order_code}
                      </td>
                      <td className="py-3 pr-4">{o.customer_name}</td>
                      <td className="py-3 pr-4">{o.restaurant_name_snapshot}</td>
                      <td className="py-3 pr-4 font-semibold tabular-nums">
                        {formatPrice(o.total)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-neutral-500">
                        {formatDateTime(o.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
