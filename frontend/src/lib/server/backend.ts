import { NextRequest, NextResponse } from "next/server";

export const accessTokenCookieName = "ui_studio_access_token";
export const refreshTokenCookieName = "ui_studio_refresh_token";

export function backendFetch(
  request: NextRequest,
  path: string,
  init: RequestInit = {},
  includeRefreshCookie = false
): Promise<Response> {
  const headers = new Headers(init.headers);
  const accessToken = request.cookies.get(accessTokenCookieName)?.value;
  const refreshToken = request.cookies.get(refreshTokenCookieName)?.value;

  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (includeRefreshCookie && refreshToken) {
    headers.set("Cookie", `${refreshTokenCookieName}=${refreshToken}`);
  }

  return fetch(`${getBackendUrl()}/api/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

function getBackendUrl(): string {
  const configuredUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!configuredUrl && process.env.NODE_ENV === "production") {
    throw new Error("Backend URL is not configured");
  }
  const url = configuredUrl || "http://localhost:3001";
  return url.replace(/\/+$/, "");
}

export async function backendJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return {
      status: "error",
      message:
        "The API returned an invalid response. Confirm BACKEND_URL points to the backend server, not another app.",
    };
  }
}

export function setAccessTokenCookie(
  response: NextResponse,
  token: string,
  maxAge: number
): void {
  response.cookies.set(accessTokenCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export function forwardRefreshCookie(
  browserResponse: NextResponse,
  backendResponse: Response
): void {
  const cookie = backendResponse.headers.get("set-cookie");
  if (cookie) {
    browserResponse.headers.append(
      "Set-Cookie",
      cookie.replace(/Path=\/api\/v1\/auth/i, "Path=/api/auth")
    );
  }
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(accessTokenCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(refreshTokenCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 0,
  });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
