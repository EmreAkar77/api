import { Suspense } from "react";
import { connection } from "next/server";
import { TaskForm } from "@/components/task-form";
import { TaskItem } from "@/components/task-item";
import { listTasks, type Task } from "@/lib/tasks";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500"
        >
          Görevler yükleniyor...
        </div>
      }
    >
      <TaskDashboard />
    </Suspense>
  );
}

async function TaskDashboard() {
  await connection();

  let tasks: Task[] = [];
  let loadError: string | null = null;

  try {
    tasks = await listTasks();
  } catch (error) {
    console.error("Could not load tasks for the dashboard.", error);
    loadError = "Demo görevleri yüklenemedi. Sunucu günlüklerini kontrol edin.";
  }

  const completedCount = tasks.filter((task) => task.done).length;

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-700">
            BTÖ-303 · Ara Uygulama 7
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Görev defteri
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Örnek görevleri web arayüzünden veya REST API üzerinden yönetin.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm shadow-slate-950/[0.02]">
          <span className="font-semibold text-slate-900">{tasks.length}</span>
          <span className="ml-1 text-slate-500">görev</span>
          <span className="mx-2 text-slate-300">·</span>
          <span className="font-semibold text-emerald-700">
            {completedCount}
          </span>
          <span className="ml-1 text-slate-500">tamamlandı</span>
        </div>
      </section>

      <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        Demo modu: Görevler sunucu belleğinde tutulur ve sunucu yeniden
        başladığında sıfırlanır. Vercel&apos;de sunucu örnekleri arasında
        paylaşılmaz.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/[0.02] sm:p-6">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-950">Yeni görev</h2>
          <p className="mt-1 text-sm text-slate-500">
            Görev listenize yeni bir madde ekleyin.
          </p>
        </div>
        <TaskForm />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-950">Tüm görevler</h2>
            <p className="mt-1 text-sm text-slate-500">
              Görev durumunu değiştirebilir veya silebilirsiniz.
            </p>
          </div>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            {loadError}
          </div>
        ) : tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="font-medium text-slate-800">Henüz görev yok.</p>
            <p className="mt-1 text-sm text-slate-500">
              Başlamak için yukarıdan yeni bir görev ekleyin.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
