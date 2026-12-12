import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 Proxy (runs on all matched pages & routes).
 * Adds security headers, request pathname context, and session presence metadata.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set(
    "x-has-session",
    request.cookies.has("ln_session") ? "1" : "0"
  );

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Security & viewport-friendly headers for all pages
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-DNS-Prefetch-Control", "on");

  return response;
}

export const config = {
  matcher: [
    /*
     * Apply proxy to all pages and API routes, excluding static assets:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico and image assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
