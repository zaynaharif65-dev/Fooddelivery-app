import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .max(100, "Password is too long."),
    confirmPassword: z.string().min(6, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(100),
  phone: z.string().trim().max(30).optional().default(""),
  default_address: z.string().trim().max(300).optional().default(""),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(80),
  phone: z.string().trim().max(30).optional().default(""),
  default_address: z.string().trim().max(300).optional().default(""),
});

export const checkoutSchema = z.object({
  restaurant_id: z.string().min(1, "Restaurant is required."),
  customer_name: z.string().trim().min(2, "Please enter your full name.").max(80),
  customer_phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(25, "Phone number is too long.")
    .regex(/^[+0-9\s()-]+$/, "Phone number contains invalid characters."),
  delivery_address: z
    .string()
    .trim()
    .min(8, "Please provide a complete delivery address.")
    .max(300),
  delivery_notes: z.string().trim().max(250).optional().default(""),
  payment_method: z.literal("COD"),
  items: z
    .array(
      z.object({
        menu_item_id: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty."),
});

export const restaurantSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name is required.").max(100),
  slug: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().max(500).optional().default(""),
  cuisine_type: z.string().trim().min(2, "Cuisine type is required.").max(60),
  address: z.string().trim().min(5, "Address is required.").max(200),
  phone: z.string().trim().max(30).optional().default(""),
  image_url: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("http://") ||
        val.startsWith("https://") ||
        val.startsWith("/"),
      "Provide a valid image URL (https://...) or leave blank."
    )
    .optional()
    .default(""),
  rating: z.coerce.number().min(0).max(5).default(4.5),
  delivery_fee: z.coerce.number().min(0, "Delivery fee cannot be negative.").max(5000),
  delivery_time_est: z.string().trim().min(2).max(40).default("25–35 min"),
  is_open: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const menuItemSchema = z.object({
  restaurant_id: z.string().min(1, "Select a restaurant."),
  category_id: z.string().nullable().optional().default(null),
  name: z.string().trim().min(2, "Item name is required.").max(100),
  description: z.string().trim().max(400).optional().default(""),
  price: z.coerce.number().positive("Price must be greater than zero.").max(100000),
  image_url: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("http://") ||
        val.startsWith("https://") ||
        val.startsWith("/"),
      "Provide a valid image URL (https://...) or leave blank."
    )
    .optional()
    .default(""),
  is_available: z.boolean().default(true),
  is_popular: z.boolean().default(false),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
});
