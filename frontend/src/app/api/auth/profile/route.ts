import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendJson } from "@/lib/server/backend";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const backendResponse = await backendFetch(request, "/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the account service" },
      { status: 502 }
    );
  }
}
