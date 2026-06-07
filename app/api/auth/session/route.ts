import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

const SESSION_COOKIE = "session";
const EXPIRES_MS = 5 * 24 * 60 * 60 * 1000; // 5 days (within Firebase max)

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON", code: "bad_request" },
      { status: 400 },
    );
  }
  const idToken =
    body &&
    typeof body === "object" &&
    "idToken" in body &&
    typeof (body as { idToken: unknown }).idToken === "string"
      ? (body as { idToken: string }).idToken
      : null;
  if (!idToken) {
    return NextResponse.json(
      { error: "Missing idToken", code: "bad_request" },
      { status: 400 },
    );
  }
  try {
    const sessionCookie = await getAdminAuth().createSessionCookie(idToken, {
      expiresIn: EXPIRES_MS,
    });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(EXPIRES_MS / 1000),
    });
    return res;
  } catch (err) {
    console.error("createSessionCookie failed", err);
    return NextResponse.json(
      { error: "Session creation failed", code: "auth_failed" },
      { status: 401 },
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
