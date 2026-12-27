"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  menu_item_id: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
}

export interface CartRestaurantMeta {
  id: string;
  name: string;
  slug: string;
  delivery_fee: number;
}

export interface PendingSwitchItem {
  restaurant: CartRestaurantMeta;
  item: Omit<CartItem, "quantity">;
}

interface CartState {
  restaurant: CartRestaurantMeta | null;
  items: CartItem[];
  pendingSwitch: PendingSwitchItem | null;
  hasHydrated: boolean;

  setHasHydrated: (state: boolean) => void;
  /**
   * Attempts to add an item.
   * Returns "added" if successful, or "conflict" when the cart already has items
   * from a different restaurant (opening the confirmation modal automatically).
   */
  addItem: (
    restaurant: CartRestaurantMeta,
    item: Omit<CartItem, "quantity">
  ) => "added" | "conflict";
  confirmReplaceCart: () => void;
  cancelReplaceCart: () => void;
  incrementItem: (menuItemId: string) => void;
  decrementItem: (menuItemId: string) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      restaurant: null,
      items: [],
      pendingSwitch: null,
      hasHydrated: false,

      setHasHydrated: (state) => set({ hasHydrated: state }),

      addItem: (restaurant, item) => {
        const current = get();

        // Single-restaurant rule enforcement
        if (
          current.items.length > 0 &&
          current.restaurant &&
          current.restaurant.id !== restaurant.id
        ) {
          set({ pendingSwitch: { restaurant, item } });
          return "conflict";
        }

        const existing = current.items.find(
          (i) => i.menu_item_id === item.menu_item_id
        );

        if (existing) {
          set({
            restaurant,
            items: current.items.map((i) =>
              i.menu_item_id === item.menu_item_id
                ? { ...i, quantity: Math.min(i.quantity + 1, 50) }
                : i
            ),
          });
        } else {
          set({
            restaurant,
            items: [...current.items, { ...item, quantity: 1 }],
          });
        }
        return "added";
      },

      confirmReplaceCart: () => {
        const pending = get().pendingSwitch;
        if (!pending) return;
        set({
          restaurant: pending.restaurant,
          items: [{ ...pending.item, quantity: 1 }],
          pendingSwitch: null,
        });
      },

      cancelReplaceCart: () => set({ pendingSwitch: null }),

      incrementItem: (menuItemId) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.menu_item_id === menuItemId
              ? { ...i, quantity: Math.min(i.quantity + 1, 50) }
              : i
          ),
        })),

      decrementItem: (menuItemId) =>
        set((state) => {
          const nextItems = state.items
            .map((i) =>
              i.menu_item_id === menuItemId
                ? { ...i, quantity: i.quantity - 1 }
                : i
            )
            .filter((i) => i.quantity > 0);
          return {
            items: nextItems,
            restaurant: nextItems.length === 0 ? null : state.restaurant,
          };
        }),

      removeItem: (menuItemId) =>
        set((state) => {
          const nextItems = state.items.filter(
            (i) => i.menu_item_id !== menuItemId
          );
          return {
            items: nextItems,
            restaurant: nextItems.length === 0 ? null : state.restaurant,
          };
        }),

      clearCart: () => set({ restaurant: null, items: [], pendingSwitch: null }),
    }),
    {
      name: "food-cart-storage-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        restaurant: state.restaurant,
        items: state.items,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function selectCartCounts(items: CartItem[], deliveryFee = 0) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const effectiveDelivery = itemCount > 0 ? deliveryFee : 0;
  return {
    itemCount,
    subtotal,
    deliveryFee: effectiveDelivery,
    total: subtotal + effectiveDelivery,
  };
}
