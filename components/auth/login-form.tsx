"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleGoogleSignIn() {
    setError(null);
    setBusy(true);
    try {
      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const initRes = await fetch("/api/auth/init", {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!initRes.ok) {
        const err = await initRes.json().catch(() => ({}));
        console.error("User profile init failed", err);
        throw new Error("Profile initialization failed");
      }

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("Session creation failed", err);
        throw new Error("Session creation failed");
      }
      // Full page load so the new httpOnly session cookie is always sent to middleware.
      window.location.assign("/");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Sign-in failed. Please try again.";
      setError(message);
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Välkky</CardTitle>
        <CardDescription>Sign in to continue.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button
          type="button"
          className="w-full"
          disabled={busy}
          onClick={() => void handleGoogleSignIn()}
        >
          {busy ? "Signing in…" : "Sign in with Google"}
        </Button>
        {error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
