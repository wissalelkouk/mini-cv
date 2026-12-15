import { NextResponse } from "next/server";

export function proxy(request) {
  const headers = new Headers(request.headers);
  const id = headers.get("x-correlation-id") || crypto.randomUUID();
  headers.set("x-correlation-id", id);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("x-correlation-id", id);
  return response;
}

export const config = { matcher: ["/api/:path*"] };
