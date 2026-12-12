"use server";

import { revalidatePath } from "next/cache";
import { createTask, deleteTask, updateTask } from "@/lib/tasks";

export type TaskActionState = {
  error?: string;
  message?: string;
};

export async function addTaskAction(
  _previousState: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const value = formData.get("title");
  if (typeof value !== "string" || value.trim().length === 0) {
    return { error: "Görev başlığı boş olamaz." };
  }

  try {
    await createTask(value.trim());
  } catch (error) {
    console.error("Could not add a demo task from the web interface.", error);
    return { error: "Demo görevi eklenemedi. Lütfen yeniden deneyin." };
  }

  revalidatePath("/");
  return { message: "Görev eklendi." };
}

export async function setTaskDoneAction(
  id: number,
  done: boolean,
): Promise<TaskActionState> {
  if (!Number.isSafeInteger(id) || id < 1 || typeof done !== "boolean") {
    return { error: "Görev bilgileri geçersiz." };
  }

  try {
    const task = await updateTask(id, { done });
    if (!task) {
      return { error: "Görev bulunamadı." };
    }
  } catch (error) {
    console.error("Could not update a demo task from the web interface.", error);
    return { error: "Görev güncellenemedi. Lütfen yeniden deneyin." };
  }

  revalidatePath("/");
  return {};
}

export async function removeTaskAction(id: number): Promise<TaskActionState> {
  if (!Number.isSafeInteger(id) || id < 1) {
    return { error: "Görev kimliği geçersiz." };
  }

  try {
    const deleted = await deleteTask(id);
    if (!deleted) {
      return { error: "Görev bulunamadı." };
    }
  } catch (error) {
    console.error("Could not delete a demo task from the web interface.", error);
    return { error: "Görev silinemedi. Lütfen yeniden deneyin." };
  }

  revalidatePath("/");
  return {};
}
