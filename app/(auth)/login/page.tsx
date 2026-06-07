/**
 * Login page — Firebase Auth Google sign-in for Välkky users.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { verifyFirebaseSessionCookie } from "@/lib/session-verify";

export default async function LoginPage() {
  const session = (await cookies()).get("session")?.value;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (
    session &&
    projectId &&
    (await verifyFirebaseSessionCookie(session, projectId))
  ) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </div>
  );
}
