import { jsonApiResponse, optionsResponse } from "@/lib/api/http";

export function GET(): Response {
  return jsonApiResponse({ ok: true });
}

export function OPTIONS(): Response {
  return optionsResponse();
}
