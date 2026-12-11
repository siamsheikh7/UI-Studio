"use client";

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  const options: RequestInit = {
    ...init,
    credentials: "same-origin",
    headers,
  };
  let response = await fetch(input, options);

  if (
    response.status === 401 &&
    typeof input === "string" &&
    input !== "/api/auth/refresh" &&
    input !== "/api/auth/login" &&
    input !== "/api/auth/register"
  ) {
    const refreshed = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "same-origin",
    });
    if (refreshed.ok) {
      response = await fetch(input, options);
    }
  }

  return response;
}

export async function readApiError(response: Response): Promise<string> {
  try {
    const result: unknown = await response.json();
    if (
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof result.message === "string"
    ) {
      return result.message;
    }
  } catch {
    // Use the status-based message below when the response is not JSON.
  }

  return response.status === 401
    ? "Your session has expired. Please sign in again."
    : "Something went wrong. Please try again.";
}
