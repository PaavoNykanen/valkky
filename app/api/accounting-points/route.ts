/**
 * GET — list user-linked metering / accounting points; POST — register a new point.
 */
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}

export async function POST() {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}
