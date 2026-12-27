import crypto from "crypto";
import fs from "fs";
import path from "path";
import { SEED_CATEGORIES, SEED_MENU_ITEMS, SEED_RESTAURANTS } from "@/lib/seed-data";
import type {
  Category,
  MenuItem,
  Order,
  OrderItem,
  Profile,
  Restaurant,
} from "@/types/database";

export interface LocalUserRecord extends Profile {
  password_hash: string;
}

export interface LocalDatabase {
  users: LocalUserRecord[];
  categories: Category[];
  restaurants: Restaurant[];
  menu_items: MenuItem[];
  orders: Order[];
  order_items: OrderItem[];
  order_seq: number;
}

const DB_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DB_DIR, "food-db.json");

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function getSessionSecret(): string {
  if (process.env.FOOD_SESSION_SECRET && process.env.FOOD_SESSION_SECRET.length >= 16) {
    return process.env.FOOD_SESSION_SECRET;
  }
  return "food-mvp-local-dev-session-secret-change-in-prod";
}

export const SESSION_COOKIE_NAME = "food_session";

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof parsed.uid === "string" ? parsed.uid : null;
  } catch {
    return null;
  }
}

function createInitialDb(): LocalDatabase {
  const now = new Date().toISOString();
  const sampleOrderId = "ord-demo-0001";

  return {
    users: [
      {
        id: "user-admin-1",
        email: "admin@food.local",
        full_name: "FOoD Admin",
        phone: "+92 300 0000001",
        default_address: "FOoD HQ, Gulberg III, Lahore",
        role: "admin",
        created_at: "2026-12-01T08:00:00.000Z",
        password_hash: hashPassword("Admin123!"),
      },
      {
        id: "user-customer-1",
        email: "demo@food.local",
        full_name: "Amina Khan",
        phone: "+92 300 9876543",
        default_address: "House 12, Street 4, Model Town, Lahore",
        role: "customer",
        created_at: "2026-12-10T09:00:00.000Z",
        password_hash: hashPassword("Customer123!"),
      },
    ],
    categories: SEED_CATEGORIES,
    restaurants: SEED_RESTAURANTS,
    menu_items: SEED_MENU_ITEMS,
    orders: [
      {
        id: sampleOrderId,
        order_code: "FD-2026-0001",
        user_id: "user-customer-1",
        restaurant_id: "rest-bamboo-burger",
        restaurant_name_snapshot: "Bamboo Burger Co.",
        customer_name: "Amina Khan",
        customer_phone: "+92 300 9876543",
        delivery_address: "House 12, Street 4, Model Town, Lahore",
        delivery_notes: "Please ring the doorbell.",
        payment_method: "COD",
        status: "preparing",
        subtotal: 2420,
        delivery_fee: 120,
        total: 2540,
        created_at: now,
        updated_at: now,
      },
    ],
    order_items: [
      {
        id: "oi-demo-1",
        order_id: sampleOrderId,
        menu_item_id: "item-classic-smash",
        item_name_snapshot: "Classic Panda Smash",
        unit_price_snapshot: 950,
        quantity: 2,
        line_total: 1900,
      },
      {
        id: "oi-demo-2",
        order_id: sampleOrderId,
        menu_item_id: "item-pepper-fries",
        item_name_snapshot: "Black Pepper Loaded Fries",
        unit_price_snapshot: 520,
        quantity: 1,
        line_total: 520,
      },
    ],
    order_seq: 1,
  };
}

export function readLocalDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = createInitialDb();
      writeLocalDb(initial);
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    const initial = createInitialDb();
    writeLocalDb(initial);
    return initial;
  }
}

export function writeLocalDb(db: LocalDatabase): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function stripPassword(user: LocalUserRecord): Profile {
  const { password_hash: _, ...safe } = user;
  return safe;
}
