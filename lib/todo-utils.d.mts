export type ItemFilter = "all" | "open" | "done";

export function isOverdue(
  dueDate: string | null,
  isDone: boolean,
  today?: string,
): boolean;

export function moveItem<T extends { id: string }>(
  items: T[],
  sourceId: string,
  targetId: string,
): T[];
