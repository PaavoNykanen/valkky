import type { Timestamp } from "firebase-admin/firestore";

/**
 * Firestore `users/{uid}` — see DECISIONS.md Data Model Summary.
 */
export type UserSubscription = {
  tier: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  valid_until: Timestamp | null;
};

export type UserUsage = {
  chat_tokens_today: number;
  chat_tokens_month: number;
  nightly_runs_month: number;
  /** ISO date (YYYY-MM-DD) for daily reset bookkeeping */
  last_reset_date: string;
};

export type UserDocument = {
  email: string;
  created_at: Timestamp;
  active_accounting_point_id: string | null;
  subscription: UserSubscription;
  usage: UserUsage;
};

/**
 * Location on an accounting point — used to resolve `cache/weather/{city_slug}`.
 * `city_slug` matches the Firestore document id under `cache/weather/`.
 */
export type AccountingPointLocation = {
  city_slug: string;
};

/**
 * Firestore `users/{uid}/accounting_points/{apId}` — see DECISIONS.md.
 */
export type AccountingPointDocument = {
  name: string;
  type: string;
  location: AccountingPointLocation | string | null;
  created_at: Timestamp;
  profile: Record<string, unknown>;
};

/**
 * One calendar day of cached forecast. Field names mirror FMI surface parameters
 * commonly used in Harmonie point forecasts (`t2m`, wind speed, precipitation).
 *
 * FMI Open Data is exposed as WFS/GML time series; the nightly job maps that into
 * these daily aggregates before writing to Firestore.
 *
 * @see https://en.ilmatieteenlaitos.fi/open-data-manual-wfs-examples-and-guidelines
 */
export type WeatherDailyForecast = {
  /** YYYY-MM-DD (Finnish local civil day) */
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  /** Short text or FMI smart symbol code, depending on ingest */
  description: string | null;
  /** Representative or max 10 m wind speed (m/s), cf. FMI `windspeedms` */
  wind_ms: number | null;
  precipitation_mm: number | null;
};

/**
 * Firestore `cache/weather/{citySlug}` — see DECISIONS.md.
 * `daily_forecasts` is populated by the ingest job; legacy single-day fields may exist.
 */
export type WeatherCacheDocument = {
  fetched_at: Timestamp;
  city: string;
  daily_forecasts?: WeatherDailyForecast[];
  /** Legacy snapshot fields — used when `daily_forecasts` is absent */
  temp_c?: number;
  description?: string;
  wind_ms?: number;
};
