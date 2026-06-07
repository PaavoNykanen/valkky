# Välkky — Architecture Decisions

This file documents non-obvious technical decisions made during development.
Updated as decisions are made. Intended for both human developers and AI agents
working on this codebase.

---

## Stack

- **Frontend + Backend:** Next.js (App Router) on Google Cloud Run
- **Database:** Firestore (NoSQL, serverless, free at hobby scale)
- **Auth:** Firebase Auth with Google sign-in
- **AI:** Anthropic API directly — Claude Sonnet for chat, Claude Haiku for nightly job
- **Hosting:** Google Cloud Run (scales to zero)
- **Nightly job:** Cloud Run Job triggered by Cloud Scheduler
- **CI/CD:** GitHub Actions — lint/build check on PRs, deploy on merge to main

## Key Decisions

### Monorepo
Single repo for Next.js app and nightly job. Shared code lives in /lib.
Reason: hobby project, one developer, simpler to manage than multiple repos.

### NoSQL (Firestore) over SQL
Data is naturally document-shaped (user profiles, recommendations, messages).
No relational queries needed. Firestore is free at hobby scale and serverless.

### Chat-driven profile management
User profile and accounting points are created and updated through chat
using Claude tool calling — not through forms or settings pages.
Reason: keeps chat as the primary interaction point, more natural UX.

### One accounting point = one chat context
Messages are stored under users/{uid}/accounting_points/{apId}/messages.
Each accounting point has its own conversation history.
Reason: keeps context focused, simpler queries, natural scope boundary.

### Sliding window for Claude context
Last 20 messages sent to Claude regardless of total conversation length.
Profile and real-time data (spot prices, weather) always in system prompt.
Reason: context window management, cost control, profile is source of truth.

### Two Claude models
- Sonnet for live chat: better reasoning, handles ambiguous requests well
- Haiku for nightly job: fast, cheap, structured task with clear input/output
Reason: cost optimization without sacrificing chat quality.

### Spot prices and weather cached in Firestore
External API calls (Fingrid, FMI) cached with TTL rather than called on demand.
Spot prices: fetched once daily after 13:00. Weather: 3h TTL per city.
Reason: reduces external API dependency, faster response times, avoids rate limits.

### No intent detection / prompt classification
System prompt guardrails + server-side validation handle security concerns.
Separate intent detection step adds latency and cost without meaningful benefit
at hobby scale.
Reason: YAGNI — add if off-topic usage becomes a real problem with real users.

### Token limits enforced server-side only
Client never makes trust decisions. Token budget checked in API route before
every Claude call. Daily limit resets in nightly job.
Reason: client-side limits are trivially bypassed.

### Tool call validation with Zod
All Claude tool call payloads validated against Zod schemas before any
Firestore write. Accounting point ownership verified on every mutation.
Reason: prompt injection defense, data integrity, prevents malformed writes.

### ELv2 License
Business source license that prevents others from offering Välkky as a
commercial managed service while allowing personal self-hosting and viewing.
Owner retains full rights to commercialize independently.
Reason: open source community benefits without giving away commercial rights.

### Feature branches → PR → merge to main → auto deploy
No separate develop branch. PRs trigger lint/build check. Merge to main
triggers Cloud Run deploy. Simple workflow appropriate for solo development.
Reason: low overhead, clear deployment trigger, scales if contributors join.

---

## Data Model Summary

### users/{uid}
email, created_at, active_accounting_point_id, subscription (tier, stripe ids,
valid_until), usage (chat_tokens_today, chat_tokens_month, nightly_runs_month,
last_reset_date)

### users/{uid}/accounting_points/{apId}
name, type, location, created_at, profile (heating, size_m2, contract, appliances)

### users/{uid}/accounting_points/{apId}/messages/{messageId}
role, content, timestamp, tokens_used

### users/{uid}/accounting_points/{apId}/recommendations/{date}
date, generated_at, recommendation_text, structured recommendations per appliance,
spot_prices, weather, tokens_used

### cache/spot_prices
fetched_at, prices array (hour, price_cents)

### cache/weather/{citySlug}
fetched_at, city, temp_c, description, wind_ms

### cache/spot_history
updated_at, monthly_averages (year-month: average_cents)

---

## API Endpoints

- POST /api/chat — streaming chat with tool calling, token tracking
- GET /api/recommendations — latest nightly snapshot for accounting point
- GET /api/spot-prices — cached Nord Pool prices
- GET /api/weather — cached FMI forecast by accounting point location
- GET /api/accounting-points — all user accounting points
- GET /api/accounting-points/:id — single accounting point detail

---

## Security Checklist

- [ ] Firebase Auth token verified on every API route
- [ ] Firestore security rules: users access only their own documents
- [ ] Tool call payloads validated with Zod before Firestore write
- [ ] Accounting point ownership verified before every mutation
- [ ] Input sanitized and capped at 2000 chars before Claude call
- [ ] Token limits checked server-side before every Claude call
- [ ] 5 accounting point limit enforced server-side
- [ ] Rate limiting on chat endpoint (20 req/min per user)
- [ ] Cloud Run service account has minimal IAM permissions
- [ ] NODE_ENV guard in nightly job prevents local accidental runs

---

## Out of Scope for MVP

- Stripe payments
- Fingrid Datahub integration (real consumption data)
- Push notifications / price alerts
- EV charger / heat pump API integrations
- Contract switch advisor
- Solar production tracking
- Multiple conversation threads per accounting point