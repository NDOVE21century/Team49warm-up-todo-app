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

function validDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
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

export async function resetPassword(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = field(formData, "email");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL must be configured for password reset.");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback?next=/reset-password%3Fupdate%3D1`,
  });
  if (error) return fail("Could not send a password reset email. Try again.");
  return { message: "If an account exists for that email, a reset link is on its way." };
}

export async function updatePassword(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = untrimmedField(formData, "password");
  if (password.length < 8) return fail("Use a password with at least 8 characters.");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Your reset link has expired. Request a new one.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail("Could not update your password. Request a new reset link.");
  redirect("/");
}

export async function signInWithProvider(formData: FormData) {
  const provider = field(formData, "provider");
  if (provider !== "google" && provider !== "github") {
    throw new Error("Unsupported sign-in provider.");
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL must be configured for OAuth sign-in.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback` },
  });
  if (error) throw new Error(`Could not start ${provider} sign-in: ${error.message}`);
  if (!data.url) throw new Error(`Could not start ${provider} sign-in.`);
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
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
  const dueDate = field(formData, "due_date");
  if (!listId || !text) return fail("Enter an item before adding it.");
  if (text.length > 240) return fail("Items must be 240 characters or fewer.");
  if (!validDate(dueDate)) return fail("Enter a valid due date.");
  const { supabase } = await getAuthenticatedClient();
  const { data: lastItem, error: orderError } = await supabase
    .from("items")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) return databaseError(orderError.message);
  const { error } = await supabase.from("items").insert({
    list_id: listId,
    text,
    due_date: dueDate || null,
    position: (lastItem?.position ?? -1) + 1,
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
  const dueDate = field(formData, "due_date");
  if (!id || !text) return fail("Item text cannot be empty.");
  if (text.length > 240) return fail("Items must be 240 characters or fewer.");
  if (!validDate(dueDate)) return fail("Enter a valid due date.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("items")
    .update({ text, due_date: dueDate || null })
    .eq("id", id);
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

export async function clearCompleted(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = field(formData, "list_id");
  if (!listId) return fail("Select a list first.");
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("list_id", listId)
    .eq("is_done", true);
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function persistItemOrder(
  listId: string,
  itemIds: string[],
): Promise<ActionState> {
  if (!listId || !Array.isArray(itemIds) || itemIds.some((id) => typeof id !== "string") ||
    new Set(itemIds).size !== itemIds.length) {
    return fail("Could not reorder these items.");
  }
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.rpc("reorder_list_items", {
    target_list_id: listId,
    ordered_item_ids: itemIds,
  });
  if (error) return databaseError(error.message);
  revalidatePath("/");
  return {};
}

export async function shareList(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const listId = field(formData, "list_id");
  const email = field(formData, "email");
  if (!listId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }
  const { supabase } = await getAuthenticatedClient();
  const { error } = await supabase.rpc("share_list_with_email", {
    target_list_id: listId,
    target_email: email,
  });
  if (error) {
    if (error.message.includes("LIST_NOT_FOUND")) {
      return fail("Could not share this list. Check the email and confirm you own the list.");
    }
    if (error.message.includes("CANNOT_SHARE_WITH_SELF")) {
      return fail("You already own this list.");
    }
    return databaseError("Could not share this list. Check the email and try again.");
  }
  revalidatePath("/");
  return { message: `List shared with ${email}.` };
}
