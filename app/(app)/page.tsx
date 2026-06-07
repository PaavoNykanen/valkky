/**
 * Home — signed-in landing; default destination after login.
 */
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Welcome to Välkky</h1>
      <p className="text-muted-foreground text-sm leading-relaxed">
        Your household energy assistant. Use chat for spot-price tips and your
        profile, or open the dashboard for an overview.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/chat">Open chat</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
