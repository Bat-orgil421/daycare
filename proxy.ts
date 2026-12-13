import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function hasValidOrigin(request: NextRequest): boolean {
  const expectedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host");
  if (!expectedHost) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === expectedHost;
    } catch {
      return false;
    }
  }

  return true;
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  const isDev = process.env.NODE_ENV === "development";
  const hasGa = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim());
  const gaScript = hasGa ? " https://www.googletagmanager.com" : "";
  const gaConnect = hasGa
    ? " https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"
    : "";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${gaScript}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${hasGa ? " https://www.google-analytics.com https://www.googletagmanager.com" : ""}`,
    "font-src 'self' data:",
    `connect-src 'self'${gaConnect}`,
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-DNS-Prefetch-Control", "on");

  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  return response;
}

/**
 * Next.js 16 Proxy (runs on all matched pages & routes).
 * Enforces staff route protection, CSRF origin checks, and security headers.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") && MUTATING_METHODS.has(request.method)) {
    if (!hasValidOrigin(request)) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "CSRF шалгалт амжилтгүй боллоо." },
          { status: 403 }
        )
      );
    }
  }

  if (pathname === "/staff" || pathname.startsWith("/staff/")) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    const session = token ? verifySessionToken(token) : null;
    if (!session || session.role !== "staff") {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/sign-in", request.url))
      );
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set(
    "x-has-session",
    request.cookies.has(COOKIE_NAME) ? "1" : "0"
  );

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  return applySecurityHeaders(response);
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
