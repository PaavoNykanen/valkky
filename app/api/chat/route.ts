/**
 * POST — streams or returns AI assistant replies; wires Anthropic + tools + user context.
 */
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}
