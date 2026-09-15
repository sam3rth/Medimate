# Medimate Tech Stack

## 1. Overview

Medimate is built as a modern full-stack web application using Next.js, TypeScript, Supabase, and Gemini. The stack is chosen to support fast development, strong type safety, secure user data handling, and AI-assisted health features.

## 2. Frontend

### Next.js

Purpose:

- Provides the web application framework.
- Supports App Router.
- Supports server-rendered and client-rendered pages.
- Allows API routes in the same project.

Current usage:

- Landing page.
- Login page.
- Signup page.
- Protected dashboard shell.
- Protected profile, reports, and symptoms pages.

### React

Purpose:

- Builds interactive UI components.

Current usage:

- Auth form.
- Logout button.
- Medical disclaimer component.

### TypeScript

Purpose:

- Adds static typing.
- Reduces runtime mistakes.
- Makes data contracts clearer.

Current usage:

- All application code is TypeScript.
- Medical severity types.
- Profile, medication, allergy, and condition types.

### Tailwind CSS

Purpose:

- Utility-first styling.
- Fast UI development.
- Consistent design without large custom CSS files.

Current usage:

- Page layouts.
- Forms.
- Buttons.
- Disclaimer styling.
- Protected shell styling.

## 3. Backend

### Next.js API Routes

Purpose:

- Provides backend endpoints inside the Next.js app.
- Handles authentication, profile APIs, and AI APIs.

Current API groups:

- `/api/auth/*`
- `/api/profile/*`
- `/api/ai/symptom-check`

Planned API groups:

- `/api/reports/*`
- `/api/timeline/*`
- `/api/health/*`
- `/api/storage/*`

### Service Layer

Purpose:

- Keeps business logic separate from API route files.
- Makes the system easier to test and maintain.

Current service folders:

- `src/services/safety`
- `src/services/ai`
- `src/services/database`

Planned service folders:

- `src/services/file`
- `src/services/timeline`
- `src/services/alerts`

## 4. Database and Auth

### Supabase Auth

Purpose:

- Handles user signup and login.
- Provides authenticated user identity.

Current usage:

- Signup API.
- Login API.
- Session API.
- Protected route access.

### Supabase PostgreSQL

Purpose:

- Stores structured application data.
- Supports relational health data.
- Supports Row-Level Security.

Planned core tables:

- profiles
- medications
- allergies
- chronic_conditions
- medical_reports
- report_analyses
- symptom_sessions
- symptom_messages
- severity_alerts
- timeline_events
- ai_logs

### Row-Level Security

Purpose:

- Ensures users can only access their own data at the database level.

Expected policy pattern:

```sql
auth.uid() = user_id
```

Why it matters:

Medical data privacy should not depend only on frontend or API code. The database itself must enforce user isolation.

### Supabase Storage

Purpose:

- Stores uploaded medical reports.

Planned usage:

- Private bucket for medical reports.
- User-specific file paths.
- File size limits.
- MIME type validation.

## 5. AI Layer

### Google Gemini

Purpose:

- Provides AI-assisted symptom explanation.
- Provides AI-assisted medical report interpretation.

Current usage:

- Symptom evaluator calls Gemini after rule-based safety checks pass.

Planned usage:

- Report analysis.
- Prompt building with user medical context.
- Structured JSON output.
- AI usage logging.

### AI Safety Pattern

The AI layer must follow this order:

1. Run deterministic rule checks.
2. If emergency rule matches, return emergency response immediately.
3. If no emergency rule matches, build cautious AI prompt.
4. Ask Gemini for structured JSON.
5. Validate AI response with Zod.
6. Run safety validation.
7. Return only safe, disclaimer-backed guidance.

## 6. Validation

### Zod

Purpose:

- Runtime validation for API inputs.
- Runtime validation for AI outputs.
- Shared schema contracts.

Current usage:

- Login validation.
- Signup validation.
- Profile validation.
- Medication validation.
- Allergy validation.
- Chronic condition validation.
- Symptom AI response validation.

## 7. Security and Session Handling

### httpOnly Cookies

Purpose:

- Store session tokens in a way that JavaScript cannot directly read.

Current usage:

- Login sets access and refresh cookies.
- Logout clears cookies.
- Protected routes check auth cookie.

### Environment Variables

Purpose:

- Store secrets and deployment configuration.

Current files:

- `.env.example`
- `.env.local`

Important environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY`
- `GEMINI_API_KEY`

Important rule:

Only `NEXT_PUBLIC_*` variables may be exposed to browser code. Service keys and Gemini keys must stay server-side.

## 8. Development Tools

### npm

Purpose:

- Dependency management.
- Script running.

Main commands:

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

### ESLint

Purpose:

- Static code linting.
- Catches style and correctness issues.

Current status:

- Configured and passing.

### TypeScript Compiler

Purpose:

- Type checking.

Current status:

- `npm run typecheck` passes.

### Git

Purpose:

- Version control.
- Tracks project history.

Current status:

- Local Git repo initialized.
- Initial project commit created.

## 9. Deployment

### Vercel

Planned purpose:

- Host the Next.js application.
- Manage deployments.
- Store production environment variables.

### Supabase Cloud

Planned purpose:

- Host production database.
- Host authentication.
- Host file storage.

## 10. Current Stack Summary

| Layer | Technology |
| --- | --- |
| Framework | Next.js |
| UI | React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Auth | Supabase Auth |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage |
| AI | Google Gemini |
| Validation | Zod |
| Version Control | Git |
| Deployment | Vercel |

## 11. Why This Stack Fits Medimate

This stack is appropriate because:

- Next.js keeps frontend and backend in one project.
- TypeScript improves safety for medical data flows.
- Supabase provides auth, database, storage, and RLS.
- Gemini supports AI-assisted health explanation.
- Zod validates untrusted user and AI input.
- Tailwind enables fast UI development.
- Vercel makes deployment straightforward.

