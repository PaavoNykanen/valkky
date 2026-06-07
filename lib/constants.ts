/**
 * App-wide constants — regions, currency, default tariffs, API endpoints, feature flags.
 */
export const APP_NAME = "Välkky";
export const APP_CODENAME = "valkky";

/** Matches `app/globals.css` — use for charts, PDFs, or anywhere CSS variables are unavailable. */
export const THEME = {
  background: "#faf6f0",
  surface: "#f5efe4",
  border: "#e8ddd0",
  primary: "#4a7c59",
  primarySoft: "#e8f4ed",
  success: "#52b788",
  accentAmber: "#f4a261",
  accentTerracotta: "#e07a5f",
  foreground: "#2c2416",
  foregroundMuted: "#8c7b6b",
} as const;

/** Recommendation / price-tier indicators (good / okay / bad). */
export const RECOMMENDATION_TIER_STYLES = {
  good: { color: "#52b788", background: "#e8f4ed" },
  okay: { color: "#f4a261", background: "#fef3e8" },
  bad: { color: "#e07a5f", background: "#fdeee9" },
} as const;
