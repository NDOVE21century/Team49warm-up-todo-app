"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  clearCompleted,
  createItem,
  createList,
  deleteItem,
  deleteList,
  persistItemOrder,
  renameList,
  shareList,
  signOut,
  toggleItem,
  updateItem,
} from "./actions";
import { isOverdue, moveItem, type ItemFilter } from "@/lib/todo-utils.mjs";
import { MutationForm } from "./mutation-form";

type TodoItem = {
  id: string;
  text: string;
  is_done: boolean;
  due_date: string | null;
  position: number;
};

type TodoList = {
  id: string;
  name: string;
  user_id: string;
  items: TodoItem[];
};

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("warm-up-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    setDark(isDark);
  }, []);

  function toggleTheme() {
    const nextDark = !dark;
    document.documentElement.dataset.theme = nextDark ? "dark" : "light";
    window.localStorage.setItem("warm-up-theme", nextDark ? "dark" : "light");
    setDark(nextDark);
  }

  return (
    <button
      className="text-button theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-pressed={dark}
    >
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

function ListCard({
  list,
  userId,
  index,
}: {
  list: TodoList;
  userId: string;
  index: number;
}) {
  const [editingList, setEditingList] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [items, setItems] = useState(list.items);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [orderError, setOrderError] = useState("");
  const [isReordering, startReordering] = useTransition();
  const latestOrder = useRef(items);
  const isOwner = list.user_id === userId;

  useEffect(() => {
    setItems(list.items);
    latestOrder.current = list.items;
  }, [list.items]);

  function saveOrder(nextItems: TodoItem[]) {
    latestOrder.current = nextItems;
    setItems(nextItems);
    setOrderError("");
    startReordering(async () => {
      const result = await persistItemOrder(list.id, nextItems.map((item) => item.id));
      if (result.error) {
        setOrderError(result.error);
        setItems(list.items);
        latestOrder.current = list.items;
      }
    });
  }

  function handleDrop(event: React.DragEvent<HTMLLIElement>, targetId: string) {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData("text/plain") || draggedItem;
    if (sourceId && sourceId !== targetId) {
      saveOrder(moveItem(latestOrder.current, sourceId, targetId));
    }
    setDraggedItem(null);
  }

  const openCount = items.filter((item) => !item.is_done).length;
  const completedCount = items.length - openCount;
  const visibleItems = items.filter((item) => {
    if (filter === "open") return !item.is_done;
    if (filter === "done") return item.is_done;
    return true;
  });

  return (
    <article className="list-card">
      <div className={`card-accent accent-${index % 4}`} />
      <div className="list-heading">
        <div className="list-title-wrap">
          {editingList ? (
            <MutationForm action={renameList} className="rename-form">
              <input type="hidden" name="list_id" value={list.id} />
              <label className="sr-only" htmlFor={`rename-${list.id}`}>Rename list</label>
              <input id={`rename-${list.id}`} name="name" defaultValue={list.name} maxLength={80} required />
              <button className="icon-button" type="submit" aria-label="Save list name">✓</button>
              <button className="icon-button" type="button" onClick={() => setEditingList(false)} aria-label="Cancel renaming">×</button>
            </MutationForm>
          ) : (
            <h2>{list.name}{!isOwner && <span className="shared-label">Shared</span>}</h2>
          )}
        </div>
        {isOwner && !editingList && (
          <div className="list-actions">
            <button className="icon-button" type="button" onClick={() => setEditingList(true)} aria-label={`Rename ${list.name}`}>✎</button>
            <MutationForm
              action={deleteList}
              className="inline-form"
              onSubmit={(event) => {
                if (!window.confirm(`Delete "${list.name}" and all its items?`)) event.preventDefault();
              }}
            >
              <input type="hidden" name="list_id" value={list.id} />
              <button className="icon-button danger" type="submit" aria-label={`Delete ${list.name}`}>⌫</button>
            </MutationForm>
          </div>
        )}
      </div>

      <p className="open-count">
        {openCount === 0 ? "All caught up" : `${openCount} ${openCount === 1 ? "thing" : "things"} to do`}
      </p>

      <div className="list-toolbar">
        <div className="filter-tabs" role="group" aria-label={`Filter ${list.name} items`}>
          {(["all", "open", "done"] as const).map((value) => (
            <button
              className={`filter-button${filter === value ? " selected" : ""}`}
              type="button"
              key={value}
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
            >
              {value === "all" ? "All" : value === "open" ? "Open" : "Done"}
            </button>
          ))}
        </div>
        {completedCount > 0 && (
          <MutationForm action={clearCompleted} className="inline-form">
            <input type="hidden" name="list_id" value={list.id} />
            <button type="submit" className="clear-completed">Clear completed</button>
          </MutationForm>
        )}
      </div>

      <ul className="item-list" aria-label={`${list.name} items`}>
        {visibleItems.map((item) => {
          const overdue = isOverdue(item.due_date, item.is_done);
          return (
            <li
              className={`todo-item${item.is_done ? " is-done" : ""}${overdue ? " is-overdue" : ""}${draggedItem === item.id ? " is-dragging" : ""}`}
              key={item.id}
              draggable={!editingItem && !isReordering}
              onDragStart={(event) => {
                setDraggedItem(item.id);
                event.dataTransfer.setData("text/plain", item.id);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, item.id)}
              onDragEnd={() => setDraggedItem(null)}
            >
              <MutationForm action={toggleItem} className="toggle-form">
                <input type="hidden" name="item_id" value={item.id} />
                <input type="hidden" name="is_done" value={String(!item.is_done)} />
                <button
                  type="submit"
                  className="check-button"
                  aria-label={item.is_done ? `Mark ${item.text} as open` : `Mark ${item.text} as done`}
                  aria-pressed={item.is_done}
                >
                  {item.is_done ? "✓" : ""}
                </button>
              </MutationForm>
              {editingItem === item.id ? (
                <MutationForm action={updateItem} className="edit-item-form">
                  <input type="hidden" name="item_id" value={item.id} />
                  <label className="sr-only" htmlFor={`edit-${item.id}`}>Edit item</label>
                  <input id={`edit-${item.id}`} name="text" defaultValue={item.text} maxLength={240} required />
                  <label className="sr-only" htmlFor={`due-${item.id}`}>Due date</label>
                  <input id={`due-${item.id}`} type="date" name="due_date" defaultValue={item.due_date ?? ""} />
                  <button className="icon-button" type="submit" aria-label="Save item">✓</button>
                  <button className="icon-button" type="button" onClick={() => setEditingItem(null)} aria-label="Cancel editing">×</button>
                </MutationForm>
              ) : (
                <>
                  <span className="item-content">
                    <span className="item-text">{item.text}</span>
                    {item.due_date && (
                      <time className="due-date" dateTime={item.due_date} aria-label={`${overdue ? "Overdue, due" : "Due"} ${item.due_date}`}>
                        {overdue ? "Overdue · " : "Due · "}{item.due_date}
                      </time>
                    )}
                  </span>
                  <div className="item-actions">
                    <button className="icon-button reorder-button" type="button" onClick={() => {
                      const currentIndex = items.findIndex((entry) => entry.id === item.id);
                      if (currentIndex > 0) saveOrder(moveItem(items, item.id, items[currentIndex - 1].id));
                    }} aria-label={`Move ${item.text} up`} disabled={items[0]?.id === item.id || isReordering}>↑</button>
                    <button className="icon-button reorder-button" type="button" onClick={() => {
                      const currentIndex = items.findIndex((entry) => entry.id === item.id);
                      if (currentIndex < items.length - 1) saveOrder(moveItem(items, item.id, items[currentIndex + 1].id));
                    }} aria-label={`Move ${item.text} down`} disabled={items[items.length - 1]?.id === item.id || isReordering}>↓</button>
                    <button className="icon-button" type="button" onClick={() => setEditingItem(item.id)} aria-label={`Edit ${item.text}`}>✎</button>
                    <MutationForm action={deleteItem} className="inline-form">
                      <input type="hidden" name="item_id" value={item.id} />
                      <button className="icon-button danger" type="submit" aria-label={`Delete ${item.text}`}>×</button>
                    </MutationForm>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>

      {orderError && <p className="inline-error" role="alert">{orderError}</p>}
      {isReordering && <span className="sr-only" aria-live="polite">Saving item order</span>}
      <MutationForm action={createItem} className="add-item-form">
        <input type="hidden" name="list_id" value={list.id} />
        <label className="sr-only" htmlFor={`add-${list.id}`}>Add an item to {list.name}</label>
        <input id={`add-${list.id}`} name="text" placeholder="Add a to-do..." maxLength={240} required />
        <label className="sr-only" htmlFor={`new-due-${list.id}`}>Due date (optional)</label>
        <input id={`new-due-${list.id}`} type="date" name="due_date" aria-label="Due date (optional)" />
        <button className="add-item-button" type="submit" aria-label="Add item">+</button>
      </MutationForm>

      {isOwner && (
        <MutationForm action={shareList} className="share-list-form">
          <input type="hidden" name="list_id" value={list.id} />
          <label className="sr-only" htmlFor={`share-${list.id}`}>Share {list.name} with email</label>
          <input id={`share-${list.id}`} name="email" type="email" placeholder="Share with email..." required />
          <button type="submit" className="share-button">Share</button>
        </MutationForm>
      )}
    </article>
  );
}

export function TodoDashboard({
  email,
  userId,
  lists,
}: {
  email: string;
  userId: string;
  lists: TodoList[];
}) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Warm Up home">
          <span className="brand-mark">w</span>
          <span>warm up</span>
        </Link>
        <div className="account">
          <ThemeToggle />
          <span className="account-email">{email}</span>
          <form action={signOut}>
            <button type="submit" className="text-button">Log out</button>
          </form>
        </div>
      </header>

      <section className="workspace">
        <div className="welcome">
          <p className="eyebrow">YOUR SPACE</p>
          <h1>A little progress<br />goes a long way.</h1>
          <p className="welcome-note">Make a list. Take it one thing at a time.</p>
        </div>

        <MutationForm action={createList} className="new-list-form">
          <label className="sr-only" htmlFor="new-list-name">New list name</label>
          <input id="new-list-name" name="name" placeholder="Name a new list..." aria-label="New list name" maxLength={80} required />
          <button type="submit" className="button primary">Create list <span aria-hidden="true">+</span></button>
        </MutationForm>

        {lists.length === 0 ? (
          <section className="empty-state">
            <div className="empty-icon" aria-hidden="true">✳</div>
            <h2>Your first list starts here</h2>
            <p>Create a list above and give all those thoughts somewhere to land.</p>
          </section>
        ) : (
          <section className="list-grid" aria-label="Your lists">
            {lists.map((list, index) => (
              <ListCard key={list.id} list={list} userId={userId} index={index} />
            ))}
          </section>
        )}
        <footer className="page-footer">Small steps count. Keep going.</footer>
      </section>
    </main>
  );
}
