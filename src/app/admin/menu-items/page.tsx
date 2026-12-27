import { getCategories, getMenuItems, getRestaurants } from "@/lib/db";
import { AdminMenuItemsClient } from "@/components/admin/AdminMenuItemsClient";

export const dynamic = "force-dynamic";

export default async function AdminMenuItemsPage() {
  const [items, restaurants, categories] = await Promise.all([
    getMenuItems(),
    getRestaurants(),
    getCategories(),
  ]);

  return (
    <AdminMenuItemsClient
      initialItems={items}
      restaurants={restaurants}
      categories={categories}
    />
  );
}
