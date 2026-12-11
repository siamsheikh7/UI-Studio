import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendJson } from "@/lib/server/backend";

export async function GET(request: NextRequest) {
  try {
    const backendResponse = await backendFetch(request, "/auth/me");
    return NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the authentication service" },
      { status: 502 }
    );
  }
}
