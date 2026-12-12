import "server-only";

export type Task = {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
};

type DemoTaskStore = {
  nextId: number;
  tasks: Task[];
};

const globalForDemo = globalThis as typeof globalThis & {
  demoTaskStore?: DemoTaskStore;
};

function createDemoTaskStore(): DemoTaskStore {
  return {
    nextId: 4,
    tasks: [
      {
        id: 1,
        title: "Ödevi bitir",
        done: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "Kütüphaneden kitap al",
        done: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        title: "Sunumu hazırla",
        done: false,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

const store = (globalForDemo.demoTaskStore ??= createDemoTaskStore());

export async function listTasks(): Promise<Task[]> {
  return store.tasks.map((task) => ({ ...task }));
}

export async function getTask(id: number): Promise<Task | null> {
  const task = store.tasks.find((item) => item.id === id);
  return task ? { ...task } : null;
}

export async function createTask(title: string): Promise<Task> {
  const task: Task = {
    id: store.nextId++,
    title,
    done: false,
    createdAt: new Date().toISOString(),
  };

  store.tasks.push(task);
  return { ...task };
}

export async function updateTask(
  id: number,
  changes: Partial<Pick<Task, "title" | "done">>,
): Promise<Task | null> {
  const task = store.tasks.find((item) => item.id === id);
  if (!task) {
    return null;
  }

  if (changes.title !== undefined) {
    task.title = changes.title;
  }
  if (changes.done !== undefined) {
    task.done = changes.done;
  }

  return { ...task };
}

export async function deleteTask(id: number): Promise<boolean> {
  const index = store.tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return false;
  }

  store.tasks.splice(index, 1);
  return true;
}
