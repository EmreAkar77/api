const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

export function jsonApiResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

export function optionsResponse(): Response {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export function errorResponse(message: string, status: number): Response {
  return jsonApiResponse({ error: message }, status);
}

export function internalErrorResponse(
  operation: string,
  error: unknown,
): Response {
  console.error(operation, error);
  return errorResponse("Sunucu hatası oluştu.", 500);
}
