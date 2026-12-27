"use client";

import React from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import type { Category, MenuItem, Restaurant } from "@/types/database";

export function AdminMenuItemsClient({
  initialItems,
  restaurants,
  categories,
}: {
  initialItems: MenuItem[];
  restaurants: Restaurant[];
  categories: Category[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<MenuItem | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [restaurantId, setRestaurantId] = React.useState(
    restaurants[0]?.id ?? ""
  );
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [price, setPrice] = React.useState("500");
  const [imageUrl, setImageUrl] = React.useState("");
  const [isAvailable, setIsAvailable] = React.useState(true);
  const [isPopular, setIsPopular] = React.useState(false);

  const restMap = new Map(restaurants.map((r) => [r.id, r.name]));

  function openCreate() {
    setEditing(null);
    setRestaurantId(restaurants[0]?.id ?? "");
    setCategoryId(categories[0]?.id ?? "");
    setName("");
    setDescription("");
    setPrice("500");
    setImageUrl("");
    setIsAvailable(true);
    setIsPopular(false);
    setModalOpen(true);
  }

  function openEdit(m: MenuItem) {
    setEditing(m);
    setRestaurantId(m.restaurant_id);
    setCategoryId(m.category_id ?? "");
    setName(m.name);
    setDescription(m.description);
    setPrice(String(m.price));
    setImageUrl(m.image_url);
    setIsAvailable(m.is_available);
    setIsPopular(m.is_popular);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      restaurant_id: restaurantId,
      category_id: categoryId || null,
      name,
      description,
      price: Number(price) || 0,
      image_url: imageUrl,
      is_available: isAvailable,
      is_popular: isPopular,
    };

    try {
      const res = await fetch(
        editing ? `/api/admin/menu-items/${editing.id}` : "/api/admin/menu-items",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save item.");
        setSaving(false);
        return;
      }

      if (editing) {
        setItems((prev) =>
          prev.map((i) => (i.id === editing.id ? data.item : i))
        );
        toast.success("Menu item updated");
      } else {
        setItems((prev) => [data.item, ...prev]);
        toast.success("Menu item created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(m: MenuItem) {
    const res = await fetch(`/api/admin/menu-items/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_available: !m.is_available }),
    });
    if (!res.ok) {
      toast.error("Failed to update availability.");
      return;
    }
    const data = await res.json();
    setItems((prev) => prev.map((i) => (i.id === m.id ? data.item : i)));
    toast.success(
      data.item.is_available ? "Marked available" : "Marked unavailable"
    );
  }

  async function handleDelete(m: MenuItem) {
    if (!confirm(`Delete "${m.name}"?`)) return;
    const res = await fetch(`/api/admin/menu-items/${m.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Could not delete item.");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== m.id));
    toast.success("Menu item deleted");
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Menu Items ({items.length})
          </h2>
          <p className="text-xs text-neutral-500">
            Assign dishes to restaurants and manage availability.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          Add Menu Item
        </button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Dish</th>
              <th className="px-4 py-3">Restaurant</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {items.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-semibold text-[#111111]">
                  {m.name}
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {m.restaurant_name || restMap.get(m.restaurant_id) || "—"}
                </td>
                <td className="px-4 py-3 font-semibold tabular-nums">
                  {formatPrice(m.price)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleAvailability(m)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      m.is_available
                        ? "bg-[#111111] text-white"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {m.is_available ? "Available" : "Sold Out"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-[#111111]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="font-display text-lg font-bold text-[#111111]">
                {editing ? "Edit Menu Item" : "Add Menu Item"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Restaurant *
                  </label>
                  <select
                    required
                    value={restaurantId}
                    onChange={(e) => setRestaurantId(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Dish Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Image URL
                </label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-6 pt-1 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                  />
                  Available
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                  />
                  Popular dish
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-neutral-300 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#111111] px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
