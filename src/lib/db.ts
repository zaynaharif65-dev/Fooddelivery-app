import crypto from "crypto";
import { slugify } from "@/lib/format";
import { readLocalDb, writeLocalDb } from "@/lib/local-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AdminStats,
  Category,
  MenuItem,
  OrderStatus,
  OrderWithItems,
  Restaurant,
} from "@/types/database";

// =========================================================================
// CATEGORIES
// =========================================================================

export async function getCategories(): Promise<Category[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as Category[];
  }
  const db = readLocalDb();
  return [...db.categories].sort((a, b) => a.sort_order - b.sort_order);
}

// =========================================================================
// RESTAURANTS
// =========================================================================

export async function getRestaurants(filters?: {
  featured?: boolean;
  search?: string;
  cuisine?: string;
}): Promise<Restaurant[]> {
  let list: Restaurant[];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("restaurants")
      .select("*")
      .order("created_at", { ascending: false });
    if (filters?.featured) query = query.eq("is_featured", true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    list = (data ?? []).map((r) => ({
      ...(r as Restaurant),
      rating: Number(r.rating),
      delivery_fee: Number(r.delivery_fee),
    }));
  } else {
    const db = readLocalDb();
    list = [...db.restaurants].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    if (filters?.featured) {
      list = list.filter((r) => r.is_featured);
    }
  }

  if (filters?.cuisine && filters.cuisine !== "all") {
    const needle = filters.cuisine.toLowerCase();
    list = list.filter(
      (r) =>
        r.cuisine_type.toLowerCase() === needle ||
        slugify(r.cuisine_type) === needle
    );
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine_type.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }

  return list;
}

export async function getRestaurantBySlug(slug: string): Promise<Restaurant | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("restaurants")
      .select("*")
      .eq("slug", slug)
      .single();
    if (!data) return null;
    return {
      ...(data as Restaurant),
      rating: Number(data.rating),
      delivery_fee: Number(data.delivery_fee),
    };
  }
  const db = readLocalDb();
  return db.restaurants.find((r) => r.slug === slug) ?? null;
}

export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", id)
      .single();
    if (!data) return null;
    return {
      ...(data as Restaurant),
      rating: Number(data.rating),
      delivery_fee: Number(data.delivery_fee),
    };
  }
  const db = readLocalDb();
  return db.restaurants.find((r) => r.id === id) ?? null;
}

export async function createRestaurant(
  input: Omit<Restaurant, "id" | "created_at">
): Promise<Restaurant> {
  const baseSlug = slugify(input.slug || input.name) || `restaurant-${Date.now()}`;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("restaurants")
      .insert({ ...input, slug: baseSlug })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      ...(data as Restaurant),
      rating: Number(data.rating),
      delivery_fee: Number(data.delivery_fee),
    };
  }

  const db = readLocalDb();
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (db.restaurants.some((r) => r.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const created: Restaurant = {
    ...input,
    id: `rest-${crypto.randomUUID()}`,
    slug: uniqueSlug,
    created_at: new Date().toISOString(),
  };
  db.restaurants.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateRestaurant(
  id: string,
  input: Partial<Omit<Restaurant, "id" | "created_at">>
): Promise<Restaurant> {
  const patch = {
    ...input,
    ...(input.slug !== undefined || input.name !== undefined
      ? { slug: slugify(input.slug || input.name || "") }
      : {}),
  };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("restaurants")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      ...(data as Restaurant),
      rating: Number(data.rating),
      delivery_fee: Number(data.delivery_fee),
    };
  }

  const db = readLocalDb();
  const idx = db.restaurants.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Restaurant not found.");

  const nextSlug = patch.slug || db.restaurants[idx].slug;
  const slugConflict = db.restaurants.some((r) => r.slug === nextSlug && r.id !== id);
  db.restaurants[idx] = {
    ...db.restaurants[idx],
    ...patch,
    slug: slugConflict ? `${nextSlug}-${Date.now().toString().slice(-4)}` : nextSlug,
  };
  writeLocalDb(db);
  return db.restaurants[idx];
}

export async function deleteRestaurant(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("restaurants").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readLocalDb();
  db.restaurants = db.restaurants.filter((r) => r.id !== id);
  db.menu_items = db.menu_items.filter((m) => m.restaurant_id !== id);
  writeLocalDb(db);
}

// =========================================================================
// MENU ITEMS
// =========================================================================

export async function getMenuItems(filters?: {
  restaurantId?: string;
  categorySlug?: string;
  popularOnly?: boolean;
  search?: string;
}): Promise<MenuItem[]> {
  let items: MenuItem[];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("menu_items")
      .select("*, restaurants(name, slug, delivery_fee, is_open), categories(name, slug)")
      .order("created_at", { ascending: false });
    if (filters?.restaurantId) query = query.eq("restaurant_id", filters.restaurantId);
    if (filters?.popularOnly) query = query.eq("is_popular", true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    items = (data ?? []).map((row: Record<string, unknown>) => {
      const rest = row.restaurants as
        | { name?: string; slug?: string; delivery_fee?: number; is_open?: boolean }
        | null;
      const cat = row.categories as { name?: string; slug?: string } | null;
      return {
        id: String(row.id),
        restaurant_id: String(row.restaurant_id),
        category_id: row.category_id ? String(row.category_id) : null,
        name: String(row.name),
        description: String(row.description ?? ""),
        price: Number(row.price),
        image_url: String(row.image_url ?? ""),
        is_available: Boolean(row.is_available),
        is_popular: Boolean(row.is_popular),
        created_at: String(row.created_at),
        restaurant_name: rest?.name,
        restaurant_slug: rest?.slug,
        restaurant_delivery_fee: rest?.delivery_fee !== undefined ? Number(rest.delivery_fee) : undefined,
        restaurant_is_open: rest?.is_open,
        category_name: cat?.name,
        category_slug: cat?.slug,
      };
    });
  } else {
    const db = readLocalDb();
    const restMap = new Map(db.restaurants.map((r) => [r.id, r]));
    const catMap = new Map(db.categories.map((c) => [c.id, c]));
    items = db.menu_items.map((m) => {
      const rest = restMap.get(m.restaurant_id);
      const cat = m.category_id ? catMap.get(m.category_id) : undefined;
      return {
        ...m,
        restaurant_name: rest?.name,
        restaurant_slug: rest?.slug,
        restaurant_delivery_fee: rest?.delivery_fee,
        restaurant_is_open: rest?.is_open,
        category_name: cat?.name,
        category_slug: cat?.slug,
      };
    });
    if (filters?.restaurantId) {
      items = items.filter((m) => m.restaurant_id === filters.restaurantId);
    }
    if (filters?.popularOnly) {
      items = items.filter((m) => m.is_popular);
    }
  }

  if (filters?.categorySlug && filters.categorySlug !== "all") {
    const needle = filters.categorySlug.toLowerCase();
    items = items.filter((m) => m.category_slug?.toLowerCase() === needle);
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.category_name?.toLowerCase().includes(q) ?? false) ||
        (m.restaurant_name?.toLowerCase().includes(q) ?? false)
    );
  }

  return items;
}

export async function getMenuItemById(id: string): Promise<MenuItem | null> {
  const list = await getMenuItems();
  return list.find((m) => m.id === id) ?? null;
}

export async function createMenuItem(
  input: Omit<MenuItem, "id" | "created_at">
): Promise<MenuItem> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("menu_items")
      .insert({
        restaurant_id: input.restaurant_id,
        category_id: input.category_id || null,
        name: input.name,
        description: input.description,
        price: input.price,
        image_url: input.image_url,
        is_available: input.is_available,
        is_popular: input.is_popular,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return { ...(data as MenuItem), price: Number(data.price) };
  }

  const db = readLocalDb();
  if (!db.restaurants.some((r) => r.id === input.restaurant_id)) {
    throw new Error("Selected restaurant does not exist.");
  }
  const created: MenuItem = {
    id: `item-${crypto.randomUUID()}`,
    restaurant_id: input.restaurant_id,
    category_id: input.category_id || null,
    name: input.name,
    description: input.description,
    price: Number(input.price),
    image_url: input.image_url,
    is_available: input.is_available,
    is_popular: input.is_popular,
    created_at: new Date().toISOString(),
  };
  db.menu_items.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateMenuItem(
  id: string,
  input: Partial<Omit<MenuItem, "id" | "created_at">>
): Promise<MenuItem> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("menu_items")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return { ...(data as MenuItem), price: Number(data.price) };
  }

  const db = readLocalDb();
  const idx = db.menu_items.findIndex((m) => m.id === id);
  if (idx === -1) throw new Error("Menu item not found.");
  db.menu_items[idx] = { ...db.menu_items[idx], ...input };
  writeLocalDb(db);
  return db.menu_items[idx];
}

export async function deleteMenuItem(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readLocalDb();
  db.menu_items = db.menu_items.filter((m) => m.id !== id);
  writeLocalDb(db);
}

// =========================================================================
// ORDERS (Server-verified pricing & single-restaurant integrity)
// =========================================================================

export async function createVerifiedOrder(params: {
  userId: string;
  restaurantId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryNotes: string;
  items: { menu_item_id: string; quantity: number }[];
}): Promise<OrderWithItems> {
  // Always fetch authoritative restaurant & catalog prices from DB
  const restaurant = await getRestaurantById(params.restaurantId);
  if (!restaurant) throw new Error("Restaurant not found.");
  if (!restaurant.is_open) {
    throw new Error(`${restaurant.name} is currently closed and not accepting orders.`);
  }

  const menu = await getMenuItems({ restaurantId: params.restaurantId });
  const menuMap = new Map(menu.map((m) => [m.id, m]));

  // Merge duplicates safely
  const qtyByItem = new Map<string, number>();
  for (const row of params.items) {
    qtyByItem.set(row.menu_item_id, (qtyByItem.get(row.menu_item_id) ?? 0) + row.quantity);
  }

  const computedItems: {
    menu_item_id: string;
    item_name_snapshot: string;
    unit_price_snapshot: number;
    quantity: number;
    line_total: number;
  }[] = [];

  let subtotal = 0;

  for (const [menuItemId, quantity] of qtyByItem.entries()) {
    const catalogItem = menuMap.get(menuItemId);
    if (!catalogItem) {
      throw new Error(
        "One or more items do not belong to the selected restaurant or were removed."
      );
    }
    if (!catalogItem.is_available) {
      throw new Error(`"${catalogItem.name}" is currently unavailable. Please remove it from your cart.`);
    }
    const unitPrice = Number(catalogItem.price);
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;
    computedItems.push({
      menu_item_id: catalogItem.id,
      item_name_snapshot: catalogItem.name,
      unit_price_snapshot: unitPrice,
      quantity,
      line_total: lineTotal,
    });
  }

  if (computedItems.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const deliveryFee = Number(restaurant.delivery_fee);
  const total = subtotal + deliveryFee;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: params.userId,
        restaurant_id: restaurant.id,
        restaurant_name_snapshot: restaurant.name,
        customer_name: params.customerName,
        customer_phone: params.customerPhone,
        delivery_address: params.deliveryAddress,
        delivery_notes: params.deliveryNotes,
        payment_method: "COD",
        status: "pending",
        subtotal,
        delivery_fee: deliveryFee,
        total,
      })
      .select("*")
      .single();

    if (orderError || !order) {
      throw new Error(orderError?.message || "Failed to place order.");
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .insert(computedItems.map((ci) => ({ ...ci, order_id: order.id })))
      .select("*");

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    return {
      ...(order as OrderWithItems),
      subtotal: Number(order.subtotal),
      delivery_fee: Number(order.delivery_fee),
      total: Number(order.total),
      items: (items ?? []).map((it) => ({
        ...it,
        unit_price_snapshot: Number(it.unit_price_snapshot),
        line_total: Number(it.line_total),
      })),
    };
  }

  const db = readLocalDb();
  db.order_seq = (db.order_seq ?? 0) + 1;
  const year = new Date().getFullYear();
  const orderCode = `FD-${year}-${String(db.order_seq).padStart(4, "0")}`;
  const orderId = `ord-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  const orderRecord = {
    id: orderId,
    order_code: orderCode,
    user_id: params.userId,
    restaurant_id: restaurant.id,
    restaurant_name_snapshot: restaurant.name,
    customer_name: params.customerName,
    customer_phone: params.customerPhone,
    delivery_address: params.deliveryAddress,
    delivery_notes: params.deliveryNotes,
    payment_method: "COD" as const,
    status: "pending" as const,
    subtotal,
    delivery_fee: deliveryFee,
    total,
    created_at: now,
    updated_at: now,
  };

  const orderItemRecords = computedItems.map((ci) => ({
    id: `oi-${crypto.randomUUID()}`,
    order_id: orderId,
    ...ci,
  }));

  db.orders.unshift(orderRecord);
  db.order_items.push(...orderItemRecords);
  writeLocalDb(db);

  return {
    ...orderRecord,
    items: orderItemRecords,
  };
}

export async function getOrdersForUser(userId: string): Promise<OrderWithItems[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapSupabaseOrder);
  }

  const db = readLocalDb();
  return db.orders
    .filter((o) => o.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((o) => ({
      ...o,
      items: db.order_items.filter((i) => i.order_id === o.id),
    }));
}

export async function getAllOrders(): Promise<OrderWithItems[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapSupabaseOrder);
  }

  const db = readLocalDb();
  return [...db.orders]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((o) => ({
      ...o,
      items: db.order_items.filter((i) => i.order_id === o.id),
    }));
}

export async function getOrderByCode(orderCode: string): Promise<OrderWithItems | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("order_code", orderCode)
      .single();
    return data ? mapSupabaseOrder(data) : null;
  }

  const db = readLocalDb();
  const order = db.orders.find((o) => o.order_code === orderCode);
  if (!order) return null;
  return {
    ...order,
    items: db.order_items.filter((i) => i.order_id === order.id),
  };
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<OrderWithItems> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .select("*, order_items(*)")
      .single();
    if (error || !data) throw new Error(error?.message || "Order not found.");
    return mapSupabaseOrder(data);
  }

  const db = readLocalDb();
  const idx = db.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) throw new Error("Order not found.");
  db.orders[idx] = {
    ...db.orders[idx],
    status,
    updated_at: new Date().toISOString(),
  };
  writeLocalDb(db);
  return {
    ...db.orders[idx],
    items: db.order_items.filter((i) => i.order_id === orderId),
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  const [orders, restaurants, menuItems] = await Promise.all([
    getAllOrders(),
    getRestaurants(),
    getMenuItems(),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  return {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    totalRevenue: activeOrders.reduce((sum, o) => sum + Number(o.total), 0),
    totalRestaurants: restaurants.length,
    totalMenuItems: menuItems.length,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSupabaseOrder(row: any): OrderWithItems {
  return {
    id: row.id,
    order_code: row.order_code,
    user_id: row.user_id,
    restaurant_id: row.restaurant_id,
    restaurant_name_snapshot: row.restaurant_name_snapshot,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    delivery_address: row.delivery_address,
    delivery_notes: row.delivery_notes ?? "",
    payment_method: "COD",
    status: row.status,
    subtotal: Number(row.subtotal),
    delivery_fee: Number(row.delivery_fee),
    total: Number(row.total),
    created_at: row.created_at,
    updated_at: row.updated_at,
    items: (row.order_items ?? []).map((it: Record<string, unknown>) => ({
      id: String(it.id),
      order_id: String(it.order_id),
      menu_item_id: it.menu_item_id ? String(it.menu_item_id) : null,
      item_name_snapshot: String(it.item_name_snapshot),
      unit_price_snapshot: Number(it.unit_price_snapshot),
      quantity: Number(it.quantity),
      line_total: Number(it.line_total),
    })),
  };
}
