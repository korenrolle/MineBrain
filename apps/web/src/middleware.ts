import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

function unauthorizedResponse() {
  return NextResponse.json(
    {
      error: "Unauthorized",
      details: "Authentication required for this API route",
    },
    { status: 401 }
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/api/") || pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return unauthorizedResponse();
  }

  const session = await verifySessionToken(token);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
