import crypto from "crypto";
import { cookies } from "next/headers";
import {
  readLocalDb,
  SESSION_COOKIE_NAME,
  signSessionToken,
  stripPassword,
  verifyPassword,
  verifySessionToken,
  writeLocalDb,
  hashPassword,
} from "@/lib/local-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getCurrentUser(): Promise<Profile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return {
        id: user.id,
        email: user.email ?? "",
        full_name: (user.user_metadata?.full_name as string) ?? "",
        phone: "",
        default_address: "",
        role: "customer",
        created_at: user.created_at,
      };
    }

    return profile as Profile;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) return null;

  const db = readLocalDb();
  const found = db.users.find((u) => u.id === userId);
  return found ? stripPassword(found) : null;
}

export async function signInUser(
  email: string,
  password: string
): Promise<{ user?: Profile; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error || !data.user) {
      return { error: error?.message || "Invalid email or password." };
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return {
      user: (profile as Profile) ?? {
        id: data.user.id,
        email: data.user.email ?? normalizedEmail,
        full_name: "",
        phone: "",
        default_address: "",
        role: "customer",
        created_at: data.user.created_at,
      },
    };
  }

  const db = readLocalDb();
  const found = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!found || !verifyPassword(password, found.password_hash)) {
    return { error: "Invalid email or password." };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signSessionToken(found.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { user: stripPassword(found) };
}

export async function signUpUser(input: {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  default_address?: string;
  emailRedirectTo?: string;
}): Promise<{ user?: Profile; error?: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: input.password,
      options: {
        data: { full_name: input.full_name },
        ...(input.emailRedirectTo
          ? { emailRedirectTo: input.emailRedirectTo }
          : {}),
      },
    });
    if (error || !data.user) {
      return { error: error?.message || "Unable to create account." };
    }
    await supabase
      .from("profiles")
      .update({
        full_name: input.full_name,
        phone: input.phone ?? "",
        default_address: input.default_address ?? "",
      })
      .eq("id", data.user.id);

    return {
      user: {
        id: data.user.id,
        email: data.user.email ?? normalizedEmail,
        full_name: input.full_name,
        phone: input.phone ?? "",
        default_address: input.default_address ?? "",
        role: "customer",
        created_at: data.user.created_at,
      },
    };
  }

  const db = readLocalDb();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { error: "An account with this email already exists." };
  }

  const newUser = {
    id: `user-${crypto.randomUUID()}`,
    email: normalizedEmail,
    full_name: input.full_name.trim(),
    phone: input.phone?.trim() ?? "",
    default_address: input.default_address?.trim() ?? "",
    role: "customer" as const,
    created_at: new Date().toISOString(),
    password_hash: hashPassword(input.password),
  };

  db.users.push(newUser);
  writeLocalDb(db);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signSessionToken(newUser.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { user: stripPassword(newUser) };
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    return;
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function updateUserProfile(
  userId: string,
  updates: { full_name: string; phone: string; default_address: string }
): Promise<{ user?: Profile; error?: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: updates.full_name,
        phone: updates.phone,
        default_address: updates.default_address,
      })
      .eq("id", userId)
      .select("*")
      .single();
    if (error || !data) return { error: error?.message || "Update failed." };
    return { user: data as Profile };
  }

  const db = readLocalDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: "Account not found." };

  db.users[idx] = {
    ...db.users[idx],
    full_name: updates.full_name,
    phone: updates.phone,
    default_address: updates.default_address,
  };
  writeLocalDb(db);
  return { user: stripPassword(db.users[idx]) };
}
