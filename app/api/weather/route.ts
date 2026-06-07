/**
 * GET — cached FMI-derived weather for the metering point’s location (Firestore only).
 *
 * Query: `accountingPointId` — UI sends the selected accounting point id; the server
 * resolves `location.city_slug` and reads `cache/weather/{citySlug}`.
 */
import { NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/middleware";
import { getAdminFirestore } from "@/lib/firebase-admin";
import {
  citySlugFromAccountingLocation,
  helsinkiTodayYmd,
  isFirestoreTimestamp,
  legacyRowFromSnapshot,
  sliceFiveDayWindow,
} from "@/lib/weather/cacheRead";

function err(status: number, message: string, code: string) {
  return NextResponse.json({ error: message, code }, { status });
}

function isDailyForecastRow(v: unknown): v is {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  description: string | null;
  wind_ms: number | null;
  precipitation_mm: number | null;
} {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  if (typeof o.date !== "string") return false;
  const numOrNull = (x: unknown) => x === null || typeof x === "number";
  return (
    numOrNull(o.temp_max_c) &&
    numOrNull(o.temp_min_c) &&
    (o.description === null || typeof o.description === "string") &&
    numOrNull(o.wind_ms) &&
    numOrNull(o.precipitation_mm)
  );
}

export async function GET(request: Request) {
  const authResult = await verifyBearerToken(request);
  if (!authResult.ok) {
    return authResult.response;
  }
  const { uid } = authResult.auth;

  const url = new URL(request.url);
  const accountingPointId = url.searchParams.get("accountingPointId")?.trim();
  if (!accountingPointId) {
    return err(400, "Missing accountingPointId", "bad_request");
  }

  const db = getAdminFirestore();
  const apRef = db.doc(`users/${uid}/accounting_points/${accountingPointId}`);

  let apSnap;
  try {
    apSnap = await apRef.get();
  } catch (e) {
    console.error("weather GET accounting point read failed", { uid, accountingPointId, e });
    return err(500, "Failed to load metering point", "firestore_error");
  }

  if (!apSnap.exists) {
    return err(404, "Accounting point not found", "not_found");
  }

  const apData = apSnap.data();
  const citySlug = citySlugFromAccountingLocation(apData?.location);
  if (!citySlug) {
    return err(400, "Accounting point has no location.city_slug", "missing_location");
  }

  const cacheRef = db.doc(`cache/weather/${citySlug}`);
  let cacheSnap;
  try {
    cacheSnap = await cacheRef.get();
  } catch (e) {
    console.error("weather GET cache read failed", { uid, citySlug, e });
    return err(500, "Failed to load weather cache", "firestore_error");
  }

  if (!cacheSnap.exists) {
    return err(404, "No cached weather for this location", "weather_not_cached");
  }

  const w = cacheSnap.data();
  if (!w || typeof w.city !== "string") {
    return err(500, "Invalid weather cache document", "invalid_cache");
  }

  const fetchedAt =
    isFirestoreTimestamp(w.fetched_at) ? w.fetched_at.toDate().toISOString() : null;

  const todayYmd = helsinkiTodayYmd();
  const rawDaily = Array.isArray(w.daily_forecasts) ? w.daily_forecasts : null;
  const normalizedDaily =
    rawDaily?.filter(isDailyForecastRow).map((r) => ({
      date: r.date,
      temp_max_c: r.temp_max_c,
      temp_min_c: r.temp_min_c,
      description: r.description,
      wind_ms: r.wind_ms,
      precipitation_mm: r.precipitation_mm,
    })) ?? [];

  const rows =
    normalizedDaily.length > 0
      ? normalizedDaily
      : [legacyRowFromSnapshot({ todayYmd, temp_c: w.temp_c, description: w.description, wind_ms: w.wind_ms })];

  const forecast = sliceFiveDayWindow(rows, todayYmd);

  return NextResponse.json({
    city: w.city,
    city_slug: citySlug,
    accounting_point_id: accountingPointId,
    fetched_at: fetchedAt,
    /** Up to five days from today through today+4 (Europe/Helsinki). */
    forecast,
  });
}
