import { getAllOrders } from "@/lib/db";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAllOrders();
  return <AdminOrdersClient initialOrders={orders} />;
}
