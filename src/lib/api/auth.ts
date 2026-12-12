import { errorResponse } from "@/lib/api/http";

export function authorizeApiRequest(request: Request): Response | null {
  const authorization = request.headers.get("authorization");
  const [scheme, token, extra] = authorization?.trim().split(/\s+/) ?? [];

  if (
    scheme?.toLowerCase() !== "bearer" ||
    !token ||
    extra !== undefined
  ) {
    return errorResponse("Yetkisiz erişim.", 401);
  }

  const expectedToken = process.env.API_KEY;
  if (!expectedToken) {
    console.error("API_KEY is not configured.");
    return errorResponse("Yetkisiz erişim.", 401);
  }

  if (token !== expectedToken) {
    return errorResponse("Yetkisiz erişim.", 401);
  }

  return null;
}
