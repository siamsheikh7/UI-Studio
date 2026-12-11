import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendJson } from "@/lib/server/backend";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendResponse = await backendFetch(request, "/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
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
