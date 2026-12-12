"use client";

import { useState, useTransition } from "react";
import { Check, Circle, Trash2 } from "lucide-react";
import { removeTaskAction, setTaskDoneAction } from "@/app/actions";
import type { Task } from "@/lib/tasks";

export function TaskItem({ task }: { task: Task }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleDone() {
    startTransition(async () => {
      const result = await setTaskDoneAction(task.id, !task.done);
      setError(result.error ?? null);
    });
  }

  function removeTask() {
    startTransition(async () => {
      const result = await removeTaskAction(task.id);
      setError(result.error ?? null);
    });
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-950/[0.02]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleDone}
          disabled={isPending}
          aria-label={task.done ? "Görevi yapılmadı olarak işaretle" : "Görevi yapıldı olarak işaretle"}
          aria-pressed={task.done}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
        >
          {task.done ? (
            <Check aria-hidden="true" size={20} />
          ) : (
            <Circle aria-hidden="true" size={20} />
          )}
        </button>

        <span
          className={`min-w-0 flex-1 break-words text-sm font-medium ${
            task.done ? "text-slate-400 line-through" : "text-slate-800"
          }`}
        >
          {task.title}
        </span>

        <span
          className={`hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${
            task.done
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {task.done ? "Tamamlandı" : "Bekliyor"}
        </span>

        <button
          type="button"
          onClick={removeTask}
          disabled={isPending}
          aria-label={`"${task.title}" görevini sil`}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
        >
          <Trash2 aria-hidden="true" size={17} />
        </button>
      </div>
      {error && (
        <p role="alert" className="ml-12 mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </li>
  );
}
