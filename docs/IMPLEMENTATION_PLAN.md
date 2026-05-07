# Medimate Architecture Alignment Brief

## Alignment Snapshot

- Stack matches source-of-truth docs: Next.js App Router + TypeScript + Tailwind.
- Service-layer-first approach established under `src/services/`.
- Rule-based emergency override implemented before AI call path.
- Mandatory medical disclaimer integrated in health-facing API output.
- Strict env validation added to prevent unsafe runtime misconfiguration.
- Auth API + protected route shell now exists for Phase 2 work.
- Lint, typecheck, and production build pass.

## Phase 1 -> Phase 2 Execution Plan

### Phase 1 (Infra + Safety Foundations)

1. Project bootstrap and strict TypeScript config.
2. Environment and secret schema validation.
3. Supabase client/server setup abstractions.
4. Safety rules module (`keywordDetector`, `severityValidator`).
5. Disclaimer primitives for health-facing surfaces.

### Phase 2 (Core Product Backbone)

1. Profile domain (`profiles`, medications, allergies, conditions services + routes).
2. Report pipeline (upload validation, storage paths, async analysis status flow).
3. AI orchestration hardening (prompt builders, parsers, JSON schema validation, logs).
4. Timeline and alerts modules (severity alert creation + user acknowledgement flow).
5. Tests for emergency rules, AI override behavior, and disclaimer coverage.
6. Replace placeholder protected pages with production UI as each module lands.
