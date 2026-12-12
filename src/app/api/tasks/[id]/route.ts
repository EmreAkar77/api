import { authorizeApiRequest } from "@/lib/api/auth";
import {
  errorResponse,
  internalErrorResponse,
  jsonApiResponse,
  optionsResponse,
} from "@/lib/api/http";
import { deleteTask, getTask, updateTask } from "@/lib/tasks";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseTaskId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export async function GET(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Görev kimliği geçersiz.", 400);
  }

  try {
    const task = await getTask(id);
    return task
      ? jsonApiResponse(task)
      : errorResponse("Görev bulunamadı.", 404);
  } catch (error) {
    return internalErrorResponse("Failed to get a task.", error);
  }
}

export async function PUT(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Görev kimliği geçersiz.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("İstek gövdesi geçerli JSON olmalıdır.", 400);
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return errorResponse("İstek gövdesi JSON nesnesi olmalıdır.", 400);
  }

  const changes: { title?: string; done?: boolean } = {};
  if ("title" in body) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      return errorResponse("Başlık boş olamaz.", 400);
    }
    changes.title = body.title.trim();
  }

  if ("done" in body) {
    if (typeof body.done !== "boolean") {
      return errorResponse("done alanı true veya false olmalıdır.", 400);
    }
    changes.done = body.done;
  }

  if (Object.keys(changes).length === 0) {
    return errorResponse("Güncellenecek title veya done alanı gönderilmelidir.", 400);
  }

  try {
    const task = await updateTask(id, changes);
    return task
      ? jsonApiResponse(task)
      : errorResponse("Görev bulunamadı.", 404);
  } catch (error) {
    return internalErrorResponse("Failed to update a task.", error);
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Görev kimliği geçersiz.", 400);
  }

  try {
    const deleted = await deleteTask(id);
    return deleted
      ? jsonApiResponse({ deleted: id })
      : errorResponse("Görev bulunamadı.", 404);
  } catch (error) {
    return internalErrorResponse("Failed to delete a task.", error);
  }
}

export function OPTIONS(): Response {
  return optionsResponse();
}
