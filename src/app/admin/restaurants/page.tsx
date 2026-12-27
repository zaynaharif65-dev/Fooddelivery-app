import { getRestaurants } from "@/lib/db";
import { AdminRestaurantsClient } from "@/components/admin/AdminRestaurantsClient";

export const dynamic = "force-dynamic";

export default async function AdminRestaurantsPage() {
  const restaurants = await getRestaurants();
  return <AdminRestaurantsClient initialRestaurants={restaurants} />;
}
