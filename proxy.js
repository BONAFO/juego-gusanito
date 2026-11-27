import { NextResponse, userAgent } from "next/server";

export function proxy(request) {
  const { device } = userAgent(request);
  const requestHeaders = new Headers(request.headers);

  requestHeaders.set(
    "x-is-mobile",
    device.type === "mobile" ? "true" : "false"
  );

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}