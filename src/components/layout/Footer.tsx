import Link from "next/link";
import { FoodLogo } from "@/components/brand/FoodLogo";

export function Footer() {
  return (
    <footer className="border-t border-neutral-800 bg-[#111111] text-neutral-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <FoodLogo variant="light" size="md" />
            <p className="text-sm leading-relaxed text-neutral-400">
              Discover curated local restaurants, explore fresh menus, and
              order with effortless Cash on Delivery.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/restaurants" className="transition hover:text-white">
                  All Restaurants
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-white">
                  Your Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition hover:text-white">
                  Track Orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>
                <Link href="/login" className="transition hover:text-white">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/profile" className="transition hover:text-white">
                  Delivery Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
              Payment &amp; Delivery
            </h3>
            <p className="text-sm text-neutral-400">
              Pay conveniently with <span className="font-semibold text-white">Cash on Delivery</span>{" "}
              when your order arrives at your doorstep.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FOoD. All rights reserved.</p>
          <p>Crafted with a monochrome panda-inspired identity.</p>
        </div>
      </div>
    </footer>
  );
}
