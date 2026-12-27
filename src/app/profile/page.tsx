import Link from "next/link";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/auth/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#111111]">
            Your Profile
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage your contact and default delivery details.
          </p>
        </div>

        <Link
          href="/orders"
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-4 py-2 text-xs font-semibold text-[#111111] transition hover:bg-neutral-100"
        >
          <Package className="h-4 w-4" />
          My Orders
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs">
        <ProfileForm user={user} />
      </div>
    </div>
  );
}
