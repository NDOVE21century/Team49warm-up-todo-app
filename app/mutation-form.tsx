"use client";

import {
  useActionState,
  type FormEventHandler,
  type ReactNode,
} from "react";
import type { ActionState } from "./actions";

export function MutationForm({
  action,
  children,
  className,
  onSubmit,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className} onSubmit={onSubmit}>
      {children}
      {state.error && <span className="inline-error" role="alert">{state.error}</span>}
      {state.message && <span className="inline-success" role="status">{state.message}</span>}
      {pending && <span className="sr-only" aria-live="polite">Saving</span>}
    </form>
  );
}
