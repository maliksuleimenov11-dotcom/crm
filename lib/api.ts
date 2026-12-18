export type ApiResponse<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function jsonResponse<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function apiError(message: string, status = 400): Response {
  return jsonResponse({ ok: false, error: message }, status);
}

export function success<T>(data: T): Response {
  return jsonResponse({ ok: true, data });
}

export function errorResponse(message: string, status = 500): Response {
  return jsonResponse({ ok: false, error: message }, status);
}

export function extractId(id: string | undefined): string | null {
  if (!id) return null;
  return id;
}

export function parseJsonBody(body: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(body);
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, unknown>;
    }
    return {};
  } catch {
    return {};
  }
}
