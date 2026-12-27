import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/checkout");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-extrabold text-[#111111]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Confirm your delivery details and pay with Cash on Delivery.
        </p>
      </div>

      <CheckoutClient user={user} />
    </div>
  );
}
