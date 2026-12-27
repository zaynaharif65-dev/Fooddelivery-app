"use client";

import React from "react";
import { toast } from "sonner";
import { formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/format";
import type { OrderStatus, OrderWithItems } from "@/types/database";

const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: OrderWithItems[];
}) {
  const [orders, setOrders] = React.useState(initialOrders);
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to update status.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? data.order : o))
    );
    toast.success(`Order ${data.order.order_code} marked as ${status}`);
  }

  const visible =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Customer Orders ({visible.length})
          </h2>
          <p className="text-xs text-neutral-500">
            Update order statuses in real time for customer tracking.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#111111]"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 space-y-4">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
            No orders match this filter.
          </div>
        ) : (
          visible.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-base font-extrabold text-[#111111]">
                      {order.order_code}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {formatDateTime(order.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-neutral-800">
                    {order.customer_name} · {order.customer_phone}
                  </p>
                  <p className="text-xs text-neutral-600">
                    {order.delivery_address}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-display text-base font-extrabold text-[#111111] tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className="rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-[#111111]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <div>
                  <span className="font-semibold text-[#111111]">
                    {order.restaurant_name_snapshot}:
                  </span>{" "}
                  {order.items
                    .map((i) => `${i.quantity}× ${i.item_name_snapshot}`)
                    .join(", ")}
                </div>
                <span className="font-medium">Payment: Cash on Delivery</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
