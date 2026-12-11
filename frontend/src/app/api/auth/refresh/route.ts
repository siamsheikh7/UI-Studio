import { NextRequest, NextResponse } from "next/server";
import {
  backendFetch,
  backendJson,
  clearAuthCookies,
  forwardRefreshCookie,
  isRecord,
  setAccessTokenCookie,
} from "@/lib/server/backend";

export async function POST(request: NextRequest) {
  try {
    const backendResponse = await backendFetch(
      request,
      "/auth/refresh",
      { method: "POST" },
      true
    );
    const payload = await backendJson(backendResponse);

    if (backendResponse.ok && isRecord(payload) && isRecord(payload.data)) {
      const { accessToken, accessTokenExpiresIn } = payload.data;
      if (typeof accessToken === "string" && typeof accessTokenExpiresIn === "number") {
        const responsePayload = { ...payload, data: { ...payload.data } };
        delete responsePayload.data.accessToken;
        delete responsePayload.data.accessTokenExpiresIn;
        const response = NextResponse.json(responsePayload, { status: backendResponse.status });
        setAccessTokenCookie(response, accessToken, accessTokenExpiresIn);
        forwardRefreshCookie(response, backendResponse);
        return response;
      }
    }

    const response = NextResponse.json(payload, { status: backendResponse.status });
    if (backendResponse.status === 401) clearAuthCookies(response);
    return response;
  } catch {
    return NextResponse.json(
      { status: "error", message: "Unable to reach the authentication service" },
      { status: 502 }
    );
  }
}
