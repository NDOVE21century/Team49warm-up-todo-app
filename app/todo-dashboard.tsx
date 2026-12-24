"use client";

import { useState } from "react";
import Link from "next/link";
import {
  createItem,
  createList,
  deleteItem,
  deleteList,
  renameList,
  toggleItem,
  updateItem,
} from "./actions";
import { logout } from "@/app/login/actions";
import { MutationForm } from "./mutation-form";

type TodoItem = {
  id: string;
  text: string;
  is_done: boolean;
};

type TodoList = {
  id: string;
  name: string;
  items: TodoItem[];
};

export function TodoDashboard({
  email,
  lists,
}: {
  email: string;
  lists: TodoList[];
}) {
  const [editingList, setEditingList] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<string | null>(null);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Warm Up home">
          <span className="brand-mark">w</span>
          <span>warm up</span>
        </Link>
        <div className="account">
          <span className="account-email">{email}</span>
          <form action={logout}>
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
          <input
            id="new-list-name"
            name="name"
            placeholder="Name a new list..."
            aria-label="New list name"
            maxLength={80}
            required
          />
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
            {lists.map((list, index) => {
              const openCount = list.items.filter((item) => !item.is_done).length;
              return (
                <article className="list-card" key={list.id}>
                  <div className={`card-accent accent-${index % 4}`} />
                  <div className="list-heading">
                    <div className="list-title-wrap">
                      {editingList === list.id ? (
                        <MutationForm action={renameList} className="rename-form">
                          <input type="hidden" name="list_id" value={list.id} />
                          <label className="sr-only" htmlFor={`rename-${list.id}`}>Rename list</label>
                          <input id={`rename-${list.id}`} name="name" defaultValue={list.name} maxLength={80} required />
                          <button className="icon-button" type="submit" aria-label="Save list name">✓</button>
                          <button className="icon-button" type="button" onClick={() => setEditingList(null)} aria-label="Cancel renaming">×</button>
                        </MutationForm>
                      ) : (
                        <h2>{list.name}</h2>
                      )}
                    </div>
                    <div className="list-actions">
                      {editingList !== list.id && (
                        <>
                          <button className="icon-button" type="button" onClick={() => setEditingList(list.id)} aria-label={`Rename ${list.name}`}>✎</button>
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
                        </>
                      )}
                    </div>
                  </div>
                  <p className="open-count">
                    {openCount === 0 ? "All caught up" : `${openCount} ${openCount === 1 ? "thing" : "things"} to do`}
                  </p>

                  <ul className="item-list">
                    {list.items.map((item) => (
                      <li className={`todo-item${item.is_done ? " is-done" : ""}`} key={item.id}>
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
                            <button className="icon-button" type="submit" aria-label="Save item">✓</button>
                            <button className="icon-button" type="button" onClick={() => setEditingItem(null)} aria-label="Cancel editing">×</button>
                          </MutationForm>
                        ) : (
                          <>
                            <span className="item-text">{item.text}</span>
                            <div className="item-actions">
                              <button className="icon-button" type="button" onClick={() => setEditingItem(item.id)} aria-label={`Edit ${item.text}`}>✎</button>
                              <MutationForm action={deleteItem} className="inline-form">
                                <input type="hidden" name="item_id" value={item.id} />
                                <button className="icon-button danger" type="submit" aria-label={`Delete ${item.text}`}>×</button>
                              </MutationForm>
                            </div>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>

                  <MutationForm action={createItem} className="add-item-form">
                    <input type="hidden" name="list_id" value={list.id} />
                    <label className="sr-only" htmlFor={`add-${list.id}`}>Add an item to {list.name}</label>
                    <input id={`add-${list.id}`} name="text" placeholder="Add a to-do..." maxLength={240} required />
                    <button className="add-item-button" type="submit" aria-label="Add item">+</button>
                  </MutationForm>
                </article>
              );
            })}
          </section>
        )}
        <footer className="page-footer">Small steps count. Keep going.</footer>
      </section>
    </main>
  );
}
