/**
 * POST — ensure `users/{uid}` exists after Firebase Auth sign-in (idempotent).
 */
import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { verifyBearerToken } from "@/lib/middleware";
import type { UserSubscription, UserUsage } from "@/lib/types";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultSubscription(): UserSubscription {
  return {
    tier: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    valid_until: null,
  };
}

function defaultUsage(): UserUsage {
  return {
    chat_tokens_today: 0,
    chat_tokens_month: 0,
    nightly_runs_month: 0,
    last_reset_date: todayIsoDate(),
  };
}

export async function POST(request: Request) {
  const verified = await verifyBearerToken(request);
  if (!verified.ok) {
    return verified.response;
  }

  const { uid, email } = verified.auth;
  const db = getAdminFirestore();
  const ref = db.collection("users").doc(uid);

  let created = false;
  try {
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (snap.exists) {
        return;
      }
      created = true;
      tx.set(ref, {
        email: email ?? "",
        created_at: FieldValue.serverTimestamp(),
        active_accounting_point_id: null,
        subscription: defaultSubscription(),
        usage: defaultUsage(),
      });
    });
  } catch (err) {
    console.error("auth/init Firestore transaction failed:", { uid, err });
    return NextResponse.json(
      { error: "Could not initialize user profile", code: "internal" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, created });
}
