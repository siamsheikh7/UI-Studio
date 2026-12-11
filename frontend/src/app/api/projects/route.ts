import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendJson } from "@/lib/server/backend";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.toString();
    const backendResponse = await backendFetch(
      request,
      `/projects${query ? `?${query}` : ""}`
    );
    return NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the project service" },
      { status: 502 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendResponse = await backendFetch(request, "/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return NextResponse.json(await backendJson(backendResponse), {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the project service" },
      { status: 502 }
    );
  }
}
