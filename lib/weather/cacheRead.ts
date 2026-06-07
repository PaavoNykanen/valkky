import type { Timestamp } from "firebase-admin/firestore";

const HELSINKI_TZ = "Europe/Helsinki";

/**
 * Today as YYYY-MM-DD in Europe/Helsinki (civil date for UI and cache keys).
 */
export function helsinkiTodayYmd(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: HELSINKI_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function parseYmd(ymd: string): { y: number; m: number; d: number } {
  const parts = ymd.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    throw new Error(`Invalid YYYY-MM-DD: ${ymd}`);
  }
  const [y, m, d] = parts;
  return { y, m, d };
}

function formatYmd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Add whole calendar days to a YYYY-MM-DD string (UTC date arithmetic on civil labels). */
export function addCalendarDays(ymd: string, delta: number): string {
  const { y, m, d } = parseYmd(ymd);
  const x = new Date(Date.UTC(y, m - 1, d + delta));
  return formatYmd(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
}

export function normalizeCitySlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

/**
 * Reads `city_slug` from accounting point `location` (object or legacy string).
 */
export function citySlugFromAccountingLocation(location: unknown): string | null {
  if (typeof location === "string") {
    const s = normalizeCitySlug(location);
    return s || null;
  }
  if (location && typeof location === "object") {
    const o = location as Record<string, unknown>;
    const slug = o.city_slug ?? o.citySlug;
    if (typeof slug === "string") {
      const s = normalizeCitySlug(slug);
      return s || null;
    }
  }
  return null;
}

export type DailyRow = {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  description: string | null;
  wind_ms: number | null;
  precipitation_mm: number | null;
};

export function isFirestoreTimestamp(v: unknown): v is Timestamp {
  return (
    typeof v === "object" &&
    v !== null &&
    "toDate" in v &&
    typeof (v as { toDate: unknown }).toDate === "function"
  );
}

/**
 * Keeps up to five rows from `today` through `today + 4` inclusive, sorted by date.
 */
export function sliceFiveDayWindow(rows: DailyRow[], todayYmd: string): DailyRow[] {
  const end = addCalendarDays(todayYmd, 4);
  const inWindow = rows.filter((r) => r.date >= todayYmd && r.date <= end);
  inWindow.sort((a, b) => a.date.localeCompare(b.date));
  return inWindow;
}

export function legacyRowFromSnapshot(input: {
  todayYmd: string;
  temp_c?: unknown;
  description?: unknown;
  wind_ms?: unknown;
}): DailyRow {
  return {
    date: input.todayYmd,
    temp_max_c: typeof input.temp_c === "number" ? input.temp_c : null,
    temp_min_c: typeof input.temp_c === "number" ? input.temp_c : null,
    description: typeof input.description === "string" ? input.description : null,
    wind_ms: typeof input.wind_ms === "number" ? input.wind_ms : null,
    precipitation_mm: null,
  };
}
