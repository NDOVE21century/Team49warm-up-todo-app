"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ActionState = {
  error?: string;
  message?: string;
};

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function untrimmedField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function fail(message: string): ActionState {
  return { error: message };
}

function databaseError(message: string): ActionState {
  return { error: message };
}

export async function signIn(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = field(formData, "email");
  const password = untrimmedField(formData, "password");
  if (!email || !password) return fail("Enter your email and password.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail("That email and password combination is not valid.");
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = field(formData, "email");
  const password = untrimmedField(formData, "password");
  if (!email || !password) return fail("Enter your email and password.");
  if (password.length < 8) return fail("Use a password with at least 8 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL must be configured for email confirmation.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback`,
    },
  });
  if (error) {
    if (/already registered|already exists/i.test(error.message)) {
      return fail("An account with that email already exists. Try logging in.");
    }
    return fail(error.message);
  }
  if (data.user?.identities?.length === 0) {
    return fail("An account with that email already exists. Try logging in.");
  }
  if (data.session) redirect("/");
  return { message: "Check your email to confirm your account, then log in." };
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function createList(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = field(formData, "name");
  if (!name) return fail("Enter a name for your list.");
  if (name.length > 80) return fail("List names must be 80 characters or fewer.");
  const { supabase, user } = await getAuthenticatedClient();
  const { error } = await supabase.from("lists").insert({ name, user_id: user.id });
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function renameList(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = field(formData, "list_id");
  const name = field(formData, "name");
  if (!id || !name) return fail("Enter a name for your list.");
  if (name.length > 80) return fail("List names must be 80 characters or fewer.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.from("lists").update({ name }).eq("id", id);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function deleteList(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = field(formData, "list_id");
  if (!id) return fail("Select a list to delete.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.from("lists").delete().eq("id", id);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function createItem(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = field(formData, "list_id");
  const text = field(formData, "text");
  if (!listId || !text) return fail("Enter an item before adding it.");
  if (text.length > 240) return fail("Items must be 240 characters or fewer.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.from("items").insert({
    list_id: listId,
    text,
  });
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function updateItem(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = field(formData, "item_id");
  const text = field(formData, "text");
  if (!id || !text) return fail("Item text cannot be empty.");
  if (text.length > 240) return fail("Items must be 240 characters or fewer.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.from("items").update({ text }).eq("id", id);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function toggleItem(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = field(formData, "item_id");
  const isDone = field(formData, "is_done");
  if (!id || !["true", "false"].includes(isDone)) {
    return fail("Could not update this item.");
  }
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("items")
    .update({ is_done: isDone === "true" })
    .eq("id", id);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function deleteItem(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const id = field(formData, "item_id");
  if (!id) return fail("Select an item to delete.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}
