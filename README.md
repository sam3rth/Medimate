# Medimate

Safety-first AI-powered medical companion built with Next.js, TypeScript, Supabase, and Gemini.

## Current Implementation Status

- Architecture baseline scaffolded in `src/`.
- Phase 2 starter services implemented:
  - `src/services/safety/*` (rule-based emergency/high detection)
  - `src/services/ai/symptomEvaluator.ts` (AI orchestration with rule override)
  - `src/app/api/ai/symptom-check/route.ts` (typed health-facing endpoint with disclaimer)
- Supabase clients and strict env validation added in `src/lib/*`.
- Auth foundation implemented:
  - `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/session`
  - `/login`, `/signup`, and protected shell routes for dashboard/profile/reports/symptoms
  - httpOnly auth cookies for route protection
- ESLint and production build are configured and passing.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Add Supabase and Gemini keys.
3. Install dependencies: `npm install`
4. Start app: `npm run dev`
5. Verify locally: `npm run lint`, `npm run typecheck`, `npm run build`

## Medical Safety

- Emergency keyword logic is deterministic and executes before AI.
- AI responses are advisory only and include mandatory disclaimer messaging.
- This project does not provide diagnosis or replace medical professionals.
