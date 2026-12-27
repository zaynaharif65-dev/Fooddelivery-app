"use client";

import React from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/lib/format";
import type { Restaurant } from "@/types/database";

export function AdminRestaurantsClient({
  initialRestaurants,
}: {
  initialRestaurants: Restaurant[];
}) {
  const [restaurants, setRestaurants] = React.useState(initialRestaurants);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Restaurant | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [name, setName] = React.useState("");
  const [cuisineType, setCuisineType] = React.useState("Burgers");
  const [address, setAddress] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [deliveryFee, setDeliveryFee] = React.useState("120");
  const [deliveryTime, setDeliveryTime] = React.useState("25–35 min");
  const [isOpen, setIsOpen] = React.useState(true);
  const [isFeatured, setIsFeatured] = React.useState(false);

  function openCreate() {
    setEditing(null);
    setName("");
    setCuisineType("Burgers");
    setAddress("");
    setPhone("");
    setDescription("");
    setImageUrl("");
    setDeliveryFee("120");
    setDeliveryTime("25–35 min");
    setIsOpen(true);
    setIsFeatured(false);
    setModalOpen(true);
  }

  function openEdit(r: Restaurant) {
    setEditing(r);
    setName(r.name);
    setCuisineType(r.cuisine_type);
    setAddress(r.address);
    setPhone(r.phone);
    setDescription(r.description);
    setImageUrl(r.image_url);
    setDeliveryFee(String(r.delivery_fee));
    setDeliveryTime(r.delivery_time_est);
    setIsOpen(r.is_open);
    setIsFeatured(r.is_featured);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name,
      cuisine_type: cuisineType,
      address,
      phone,
      description,
      image_url: imageUrl,
      delivery_fee: Number(deliveryFee) || 0,
      delivery_time_est: deliveryTime,
      is_open: isOpen,
      is_featured: isFeatured,
    };

    try {
      const res = await fetch(
        editing ? `/api/admin/restaurants/${editing.id}` : "/api/admin/restaurants",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save restaurant.");
        setSaving(false);
        return;
      }

      if (editing) {
        setRestaurants((prev) =>
          prev.map((r) => (r.id === editing.id ? data.restaurant : r))
        );
        toast.success("Restaurant updated");
      } else {
        setRestaurants((prev) => [data.restaurant, ...prev]);
        toast.success("Restaurant created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(r: Restaurant) {
    if (!confirm(`Delete "${r.name}" and all its menu items?`)) return;
    const res = await fetch(`/api/admin/restaurants/${r.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Could not delete restaurant.");
      return;
    }
    setRestaurants((prev) => prev.filter((item) => item.id !== r.id));
    toast.success("Restaurant deleted");
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Restaurants ({restaurants.length})
          </h2>
          <p className="text-xs text-neutral-500">
            Add, edit, or remove restaurants on FOoD.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          Add Restaurant
        </button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Cuisine</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {restaurants.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-semibold text-[#111111]">
                  {r.name}
                  {r.is_featured && (
                    <span className="ml-2 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-700">
                      Featured
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-neutral-600">{r.cuisine_type}</td>
                <td className="px-4 py-3 tabular-nums">
                  {formatPrice(r.delivery_fee)} · {r.delivery_time_est}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      r.is_open
                        ? "bg-[#111111] text-white"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {r.is_open ? "Open" : "Closed"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-[#111111]"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                      title="Delete"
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
                {editing ? "Edit Restaurant" : "Add Restaurant"}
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
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Cuisine Type *
                  </label>
                  <input
                    required
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Phone
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Address *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                />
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
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Delivery Fee (Rs.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Estimated Time
                  </label>
                  <input
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-6 pt-1 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isOpen}
                    onChange={(e) => setIsOpen(e.target.checked)}
                  />
                  Open for orders
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured on home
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
