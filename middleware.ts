import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { verifyFirebaseSessionCookie } from "@/lib/session-verify";

const protectedPaths = ["/", "/chat", "/dashboard", "/profile"];

function isProtectedPath(pathname: string): boolean {
  return protectedPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export async function middleware(request: NextRequest) {
  if (!isProtectedPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const session = request.cookies.get("session")?.value;
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const valid = await verifyFirebaseSessionCookie(session, projectId);
  if (!valid) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/chat/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
  ],
};
