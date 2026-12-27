import { Check, XCircle } from "lucide-react";
import { ORDER_STATUS_STEPS } from "@/lib/format";
import type { OrderStatus } from "@/types/database";

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
        <XCircle className="h-5 w-5 shrink-0" />
        <div>
          <p className="text-sm font-bold">Order Cancelled</p>
          <p className="text-xs">
            This order was cancelled. Contact support if you have questions.
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {ORDER_STATUS_STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const active = idx === currentIdx;
        return (
          <div
            key={step.key}
            className={`rounded-2xl border p-3.5 transition ${
              active
                ? "border-[#111111] bg-[#111111] text-white"
                : done
                ? "border-neutral-300 bg-neutral-100 text-[#111111]"
                : "border-neutral-200 bg-white text-neutral-400"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Step {idx + 1}
              </span>
              {done && <Check className="h-4 w-4" />}
            </div>
            <p className="mt-1 font-display text-sm font-bold">{step.label}</p>
            <p
              className={`mt-0.5 text-[11px] ${
                active
                  ? "text-neutral-300"
                  : done
                  ? "text-neutral-600"
                  : "text-neutral-400"
              }`}
            >
              {step.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
