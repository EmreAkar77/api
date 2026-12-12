import { authorizeApiRequest } from "@/lib/api/auth";
import {
  errorResponse,
  internalErrorResponse,
  jsonApiResponse,
  optionsResponse,
} from "@/lib/api/http";
import { createTask, listTasks } from "@/lib/tasks";

export async function GET(request: Request): Promise<Response> {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  try {
    return jsonApiResponse(await listTasks());
  } catch (error) {
    return internalErrorResponse("Failed to list tasks.", error);
  }
}

export async function POST(request: Request): Promise<Response> {
  const authorizationError = authorizeApiRequest(request);
  if (authorizationError) {
    return authorizationError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("İstek gövdesi geçerli JSON olmalıdır.", 400);
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("title" in body) ||
    typeof body.title !== "string" ||
    body.title.trim().length === 0
  ) {
    return errorResponse("Başlık boş olamaz.", 400);
  }

  try {
    return jsonApiResponse(await createTask(body.title.trim()), 201);
  } catch (error) {
    return internalErrorResponse("Failed to create a task.", error);
  }
}

export function OPTIONS(): Response {
  return optionsResponse();
}
