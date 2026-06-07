/**
 * GET — exposes cached or live Nordic/Finnish spot electricity prices for the UI and jobs.
 */
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}
