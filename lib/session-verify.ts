import { decodeProtectedHeader } from "jose/decode/protected_header";
import { importX509 } from "jose/key/import";
import { jwtVerify } from "jose/jwt/verify";

/**
 * Firebase session cookies must be verified with certs from Identity Toolkit — not the
 * `securetoken` JWKS used for ID tokens. See:
 * https://firebase.google.com/docs/auth/admin/manage-cookies#verify_session_cookies_using_a_third-party_jwt_library
 */
const SESSION_COOKIE_PUBLIC_KEYS_URL =
  "https://www.googleapis.com/identitytoolkit/v3/relyingparty/publicKeys";

type KeysCache = {
  keys: Record<string, string>;
  expiresAtMs: number;
};

let keysCache: KeysCache | null = null;

async function getSessionCookiePublicKeys(): Promise<Record<string, string>> {
  const now = Date.now();
  if (keysCache && now < keysCache.expiresAtMs) {
    return keysCache.keys;
  }

  const res = await fetch(SESSION_COOKIE_PUBLIC_KEYS_URL);
  if (!res.ok) {
    throw new Error(`Firebase session public keys request failed: ${res.status}`);
  }

  const maxAgeHeader = res.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1];
  const maxAgeSec = maxAgeHeader ? parseInt(maxAgeHeader, 10) : 3600;
  const ttlMs = Math.min(Math.max(maxAgeSec * 1000, 60_000), 24 * 60 * 60 * 1000);

  const keys = (await res.json()) as Record<string, string>;
  keysCache = { keys, expiresAtMs: now + ttlMs };
  return keys;
}

async function verifySessionJwt(token: string, projectId: string, pem: string): Promise<void> {
  const key = await importX509(pem, "RS256");
  await jwtVerify(token, key, {
    issuer: `https://session.firebase.google.com/${projectId}`,
    audience: projectId,
    algorithms: ["RS256"],
    clockTolerance: 60,
  });
}

/**
 * Verifies a Firebase session cookie JWT (Edge-safe; matches Admin session cookie rules).
 */
export async function verifyFirebaseSessionCookie(
  token: string,
  projectId: string,
): Promise<boolean> {
  try {
    const header = decodeProtectedHeader(token);
    if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
      return false;
    }

    let keys = await getSessionCookiePublicKeys();
    let pem = keys[header.kid];
    if (!pem) {
      keysCache = null;
      keys = await getSessionCookiePublicKeys();
      pem = keys[header.kid];
    }
    if (!pem) {
      return false;
    }

    await verifySessionJwt(token, projectId, pem);
    return true;
  } catch {
    return false;
  }
}
