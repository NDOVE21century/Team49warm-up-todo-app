import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TodoDashboard } from "./todo-dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: lists, error: listsError } = await supabase
    .from("lists")
    .select("id, name")
    .order("created_at", { ascending: true });
  if (listsError) throw new Error(`Could not load lists: ${listsError.message}`);

  const listIds = (lists ?? []).map((list) => list.id);
  const { data: items, error: itemsError } = listIds.length
    ? await supabase
        .from("items")
        .select("id, list_id, text, is_done")
        .in("list_id", listIds)
        .order("created_at", { ascending: true })
    : { data: [], error: null };
  if (itemsError) throw new Error(`Could not load items: ${itemsError.message}`);

  const itemsByList = new Map<
    string,
    { id: string; text: string; is_done: boolean }[]
  >();
  for (const item of items ?? []) {
    const listItems = itemsByList.get(item.list_id) ?? [];
    listItems.push(item);
    itemsByList.set(item.list_id, listItems);
  }

  return (
    <TodoDashboard
      email={user.email ?? ""}
      lists={(lists ?? []).map((list) => ({
        ...list,
        items: (itemsByList.get(list.id) ?? []).map(({ id, text, is_done }) => ({
          id,
          text,
          is_done,
        })),
      }))}
    />
  );
}
