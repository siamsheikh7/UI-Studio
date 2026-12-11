import { NextRequest, NextResponse } from "next/server";
import {
  backendFetch,
  backendJson,
  clearAuthCookies,
} from "@/lib/server/backend";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const backendResponse = await backendFetch(request, "/auth/change-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const response = NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
    if (backendResponse.ok) {
      clearAuthCookies(response);
    }
    return response;
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the account service" },
      { status: 502 }
    );
  }
}
