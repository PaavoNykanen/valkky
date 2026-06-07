import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

export type VerifiedAuth = {
  uid: string;
  email: string | undefined;
};

export type VerifyBearerResult =
  | { ok: true; auth: VerifiedAuth }
  | { ok: false; response: NextResponse };

const authJson = (status: number, message: string, code: string) =>
  NextResponse.json({ error: message, code }, { status });

/**
 * Verifies `Authorization: Bearer <Firebase ID token>` (API routes, Node runtime).
 */
export async function verifyBearerToken(request: Request): Promise<VerifyBearerResult> {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    return {
      ok: false,
      response: authJson(401, "Missing bearer token", "unauthorized"),
    };
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return {
      ok: false,
      response: authJson(401, "Missing bearer token", "unauthorized"),
    };
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    return {
      ok: true,
      auth: { uid: decoded.uid, email: decoded.email },
    };
  } catch (err) {
    console.error("verifyIdToken failed:", err);
    return {
      ok: false,
      response: authJson(401, "Invalid or expired token", "auth_failed"),
    };
  }
}

/**
 * Returns the authenticated Firebase user id from the session cookie, or null.
 * Use in API routes (Node runtime).
 */
export async function getUserIdFromSessionCookie(
  request: NextRequest,
): Promise<string | null> {
  const session = request.cookies.get("session")?.value;
  if (!session) return null;
  try {
    const decoded = await getAdminAuth().verifySessionCookie(session, true);
    return decoded.uid;
  } catch {
    return null;
  }
}
