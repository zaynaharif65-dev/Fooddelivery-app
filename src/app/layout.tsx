import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ReplaceCartModal } from "@/components/menu/ReplaceCartModal";

export const metadata: Metadata = {
  title: "FOoD — Fresh Meals, Delivered Simply",
  description:
    "Explore curated restaurants, browse menus, and order with Cash on Delivery on FOoD.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-white font-sans text-[#111111]">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
        <ReplaceCartModal />
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
