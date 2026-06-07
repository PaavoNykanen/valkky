"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";

const tabs = [
  { href: "/", label: "Home" },
  { href: "/chat", label: "Chat" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const res = await fetch("/api/auth/session", { method: "DELETE" });
    if (!res.ok) {
      console.error("Failed to clear session cookie");
    }
    await signOut(getFirebaseAuth());
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-4 border-b border-border px-4 py-3">
        <nav className="flex gap-4">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={
                pathname === t.href ? "font-medium underline" : undefined
              }
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="ml-auto text-sm underline"
        >
          Log out
        </button>
      </header>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
