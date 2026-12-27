import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, ArrowRight, MapPin, Phone, Banknote } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrderByCode } from "@/lib/db";
import { formatDateTime, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Order Confirmed
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#111111]">
            {order.order_code}
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Thank you, <span className="font-semibold text-[#111111]">{order.customer_name}</span>! Your
            order from <span className="font-semibold text-[#111111]">{order.restaurant_name_snapshot}</span>{" "}
            has been received.
          </p>
        </div>

        <div className="mt-8 space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-sm">
          <div className="flex items-start gap-2.5 text-neutral-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
            <span>{order.delivery_address}</span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-700">
            <Phone className="h-4 w-4 shrink-0 text-neutral-500" />
            <span>{order.customer_phone}</span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-700">
            <Banknote className="h-4 w-4 shrink-0 text-neutral-500" />
            <span>
              Cash on Delivery · Placed {formatDateTime(order.created_at)}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-neutral-500">
            Items Ordered
          </h2>
          <ul className="mt-3 divide-y divide-neutral-100 border-y border-neutral-200">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2.5 text-sm"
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

          <div className="mt-4 space-y-1.5 text-sm">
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
              <span>Total Due (COD)</span>
              <span className="tabular-nums">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/orders/${order.order_code}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Track Order <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/restaurants"
            className="flex flex-1 items-center justify-center rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-[#111111] transition hover:bg-neutral-100"
          >
            Browse Restaurants
          </Link>
        </div>
      </div>
    </div>
  );
}
