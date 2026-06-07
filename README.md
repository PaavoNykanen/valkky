# Välkky ⚡

An AI-powered Finnish household energy assistant that helps you optimize electricity consumption based on real-time spot prices, weather forecasts, and your personal household profile.

---

## What it does

Välkky combines Nord Pool spot price data, Finnish Meteorological Institute weather forecasts, and a personalized household profile to give you daily recommendations on when to run high-load appliances — sauna, EV charging, laundry, heating, and more.

Instead of manually checking electricity prices and doing the math yourself, Välkky does it for you. Every morning you get a fresh recommendation: tonight is a good sauna night, charge your EV after 23:00, skip the dishwasher until tomorrow. When you want to dig deeper, a chat assistant is available with full context about your household and tonight's prices.

---

## Features

- **Conversational profile setup** — tell the chat assistant about your home, appliances, and electricity contract. No forms, no settings pages.
- **Nightly AI recommendations** — generated every night using Claude Haiku, tailored to your household profile, tonight's spot prices, and local weather.
- **Per-appliance verdicts** — clear good / okay / not tonight guidance for each of your appliances with estimated cost in euros.
- **Spot price dashboard** — 48-hour colour-coded price chart so you can see the full picture at a glance.
- **5-day weather forecast** — temperature and wind, relevant because Finnish spot prices correlate strongly with wind production.
- **Live chat assistant** — ask follow-up questions, update your profile, or get advice on specific situations. Context-aware and streaming.
- **Multiple accounting points** — manage your primary home and summer cottage under one account, each with its own profile and recommendations.
- **Contract-aware advice** — spot and consumption-impact contract users get hourly timing optimization. Fixed-contract users get general consumption advice.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend + API | Next.js (App Router), TypeScript, Tailwind CSS |
| Database | Firestore |
| Auth | Firebase Auth (Google sign-in) |
| AI | Anthropic API — Claude Sonnet (chat), Claude Haiku (nightly job) |
| Hosting | Google Cloud Run |
| Nightly job | Cloud Run Job + Cloud Scheduler |
| CI/CD | GitHub Actions |

---

## Data sources

- **Spot prices** — [Fingrid Open Data API](https://data.fingrid.fi) (Nord Pool Finnish price area, free, no key required for public datasets)
- **Weather** — [Finnish Meteorological Institute open API](https://open-meteo.com) (free, no key required)

No proprietary data sources. No Datahub integration in the current version — household profile is built conversationally through chat.

---

## Project structure

```
/
├── app/                        # Next.js app router — pages and API routes
│   ├── (auth)/login/           # Login page
│   ├── (app)/chat/             # Chat view
│   ├── (app)/dashboard/        # Recommendations and reporting view
│   ├── (app)/profile/          # Profile view (read-only, managed via chat)
│   └── api/                    # Backend API routes
│       ├── chat/               # Streaming chat endpoint with tool calling
│       ├── recommendations/    # Latest nightly recommendation snapshot
│       ├── spot-prices/        # Cached Nord Pool prices
│       ├── weather/            # Cached FMI forecast by location
│       └── accounting-points/  # User accounting point data
├── jobs/
│   └── nightly/                # Cloud Run Job — generates nightly recommendations
├── lib/
│   ├── prompts/                # System prompt builders (onboarding, chat, nightly)
│   ├── tools/                  # Claude tool definitions and validators
│   ├── validators/             # Zod schemas for tool call payload validation
│   ├── types/                  # Shared TypeScript types
│   ├── anthropic.ts            # Anthropic client
│   ├── firebase-admin.ts       # Firestore admin client (server-side)
│   ├── firebase-client.ts      # Firebase client (browser-side)
│   ├── middleware.ts            # Auth token verification
│   └── constants.ts            # Token limits, tier config, app constants
└── DECISIONS.md                # Architecture decision log
```

---

## Getting started

### Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/installation) (or enable Corepack: `corepack enable` — the repo pins the version in `package.json` via `packageManager`)
- A Google Cloud / Firebase project
- An Anthropic API key

### 1. Clone and install

```bash
git clone https://github.com/yourusername/valkky.git
cd valkky
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the values in `.env.local`. See `.env.example` for descriptions of each variable.

### 3. Set up Firebase

- Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
- Enable Firestore in native mode
- Enable Authentication with Google provider
- Generate a service account key for server-side access
- Copy the web app config values into your `.env.local`

### 4. Run locally

```bash
pnpm dev
```

The app runs at `http://localhost:3000`.

### 5. Run the nightly job locally

```bash
# Remove the NODE_ENV guard temporarily or set NODE_ENV=production
pnpm exec ts-node jobs/nightly/index.ts
```

---

## Architecture decisions

See [DECISIONS.md](./DECISIONS.md) for a full log of non-obvious technical decisions — why certain approaches were chosen, what was considered and rejected, and notes for anyone (human or AI agent) working on the codebase.

---

## Roadmap

**MVP (current)**
- [x] Project structure and architecture design
- [ ] Google auth and app shell
- [ ] Conversational profile setup with tool calling
- [ ] Spot price and weather API integration
- [ ] Nightly recommendation job
- [ ] Dashboard with prices, weather, and verdicts
- [ ] Chat history with pagination
- [ ] Profile view
- [ ] Deployment to Cloud Run

**Post-MVP**
- [ ] Fingrid Datahub integration for real consumption history
- [ ] EV charger API integrations (Easee, Zaptec, Tesla)
- [ ] Heat pump integrations (Nibe, Mitsubishi)
- [ ] Price alerts and push notifications
- [ ] Contract switch advisor with historical spot data analysis
- [ ] Solar panel production tracking and sell-back optimization
- [ ] Negative price event alerts
- [ ] Stripe payments and paid tier
- [ ] Weekly consumption summary
- [ ] Swedish and Estonian market support

---

## Contributing

Välkky is a personal project in active early development. If you have ideas, found a bug, or want to contribute, feel free to open an issue. Pull requests are welcome once the MVP is stable.

---

## Copyright

Copyright (c) 2025 Paavo. All rights reserved.

This project is not open source. No part of this codebase may be used, copied, modified, or distributed without explicit written permission from the author.