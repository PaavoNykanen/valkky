/**
 * GET/PATCH/DELETE — single accounting point by ID (Finnish sähkön mittauspiste).
 */
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, _ctx: Params) {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}
