import type { OrderStatus } from "@/types/database";

export function formatPrice(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return `Rs. ${value.toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  })}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const ORDER_STATUS_STEPS: {
  key: Exclude<OrderStatus, "cancelled">;
  label: string;
  description: string;
}[] = [
  { key: "pending", label: "Pending", description: "Order received by FOoD" },
  { key: "confirmed", label: "Confirmed", description: "Restaurant accepted your order" },
  { key: "preparing", label: "Preparing", description: "Freshly cooking your meal" },
  { key: "out_for_delivery", label: "Out for Delivery", description: "Rider is on the way" },
  { key: "delivered", label: "Delivered", description: "Enjoy your meal!" },
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "bg-neutral-100 text-neutral-800 border-neutral-300",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-neutral-200 text-neutral-900 border-neutral-400",
  },
  preparing: {
    label: "Preparing",
    badgeClass: "bg-neutral-800 text-white border-neutral-800",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badgeClass: "bg-black text-white border-black",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-neutral-900 text-white border-neutral-900",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
};
