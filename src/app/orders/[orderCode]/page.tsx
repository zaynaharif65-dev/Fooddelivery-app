import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Banknote } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrderByCode } from "@/lib/db";
import { formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import { OrderStatusStepper } from "@/components/orders/OrderStatusStepper";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { orderCode } = await params;
  const order = await getOrderByCode(orderCode);
  if (!order || (order.user_id !== user.id && user.role !== "admin")) {
    notFound();
  }

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-extrabold text-[#111111]">
              {order.order_code}
            </h1>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {order.restaurant_name_snapshot} · Placed{" "}
            {formatDateTime(order.created_at)}
          </p>
        </div>
      </div>

      {/* Live Status Stepper */}
      <div className="mt-6">
        <OrderStatusStepper status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 md:col-span-7">
          <h2 className="font-display text-base font-bold text-[#111111]">
            Order Items
          </h2>
          <ul className="mt-4 divide-y divide-neutral-100">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span>
                  <span className="font-semibold">{item.quantity}×</span>{" "}
                  {item.item_name_snapshot}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatPrice(item.line_total)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Delivery Fee</span>
              <span className="tabular-nums">
                {formatPrice(order.delivery_fee)}
              </span>
            </div>
            <div className="flex justify-between pt-1 font-display text-lg font-extrabold text-[#111111]">
              <span>Total (COD)</span>
              <span className="tabular-nums">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 md:col-span-5">
          <h2 className="font-display text-base font-bold text-[#111111]">
            Delivery Details
          </h2>
          <div className="mt-4 space-y-3 text-sm text-neutral-700">
            <p className="font-semibold text-[#111111]">{order.customer_name}</p>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
              <span>{order.delivery_address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-neutral-500" />
              <span>{order.customer_phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Banknote className="h-4 w-4 shrink-0 text-neutral-500" />
              <span>Cash on Delivery</span>
            </div>
            {order.delivery_notes && (
              <p className="rounded-xl border border-neutral-200 bg-white p-3 text-xs text-neutral-600">
                Note: {order.delivery_notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
