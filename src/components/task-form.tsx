"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { addTaskAction, type TaskActionState } from "@/app/actions";

const initialState: TaskActionState = {};

export function TaskForm() {
  const [state, formAction, isPending] = useActionState(
    addTaskAction,
    initialState,
  );

  return (
    <div>
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="task-title">
          Yeni görev başlığı
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          required
          maxLength={200}
          placeholder="Örn. Sunum notlarını gözden geçir"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus aria-hidden="true" size={18} />
          {isPending ? "Ekleniyor..." : "Görev ekle"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="mt-3 text-sm text-emerald-700">
          {state.message}
        </p>
      )}
    </div>
  );
}
