import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendJson } from "@/lib/server/backend";

type RouteContext = { params: Promise<{ id: string }> };

async function proxy(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "PATCH" | "DELETE"
) {
  try {
    const { id } = await context.params;
    const init: RequestInit = { method };
    if (method === "PATCH") {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(await request.json());
    }
    const backendResponse = await backendFetch(
      request,
      `/projects/${encodeURIComponent(id)}`,
      init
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

export function GET(request: NextRequest, context: RouteContext) {
  return proxy(request, context, "GET");
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return proxy(request, context, "PATCH");
}

export function DELETE(request: NextRequest, context: RouteContext) {
  return proxy(request, context, "DELETE");
}
