import { NextRequest, NextResponse } from "next/server";
import {
  backendFetch,
  backendJson,
  clearAuthCookies,
} from "@/lib/server/backend";

export async function POST(request: NextRequest) {
  try {
    const backendResponse = await backendFetch(
      request,
      "/auth/logout",
      { method: "POST" },
      true
    );
    const response = NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
    clearAuthCookies(response);
    return response;
  } catch {
    const response = NextResponse.json(
      { status: "error", message: "Unable to reach the authentication service" },
      { status: 502 }
    );
    clearAuthCookies(response);
    return response;
  }
}
