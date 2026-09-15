# Medimate — Project Folder Structure & Organization

## Complete Directory Layout

```
medimate/
│
├── .gitignore
├── .eslintrc.json
├── .prettierrc.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── package.json
├── package-lock.json
│
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   ├── og-image.png
│   └── images/
│       ├── empty-state-reports.svg
│       ├── empty-state-timeline.svg
│       └── illustration-health.svg
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout
│   │   ├── error.tsx                     # Global error boundary
│   │   ├── not-found.tsx                 # 404 page
│   │   ├── page.tsx                      # Landing page
│   │   │
│   │   ├── (auth)/                       # Auth route group (unprotected)
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── forgot-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (protected)/                  # Protected route group
│   │   │   ├── layout.tsx                # Auth check + nav
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   │
│   │   │   ├── profile/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── layout.tsx
│   │   │   │   └── edit/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx              # List reports
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── upload/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx          # Report detail
│   │   │   │       └── layout.tsx
│   │   │   │
│   │   │   ├── symptoms/
│   │   │   │   ├── page.tsx              # Symptom checker
│   │   │   │   ├── layout.tsx
│   │   │   │   └── [sessionId]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── timeline/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   │
│   │   │   ├── settings/
│   │   │   │   ├── page.tsx
│   │   │   │   └── layout.tsx
│   │   │   │
│   │   │   └── health/
│   │   │       ├── page.tsx              # Vitals tracking
│   │   │       └── layout.tsx
│   │   │
│   │   └── api/                          # API routes
│   │       ├── auth/
│   │       │   ├── signup/
│   │       │   │   └── route.ts
│   │       │   ├── login/
│   │       │   │   └── route.ts
│   │       │   ├── logout/
│   │       │   │   └── route.ts
│   │       │   ├── refresh/
│   │       │   │   └── route.ts
│   │       │   └── session/
│   │       │       └── route.ts
│   │       │
│   │       ├── profile/
│   │       │   ├── route.ts              # GET, PUT
│   │       │   ├── medications/
│   │       │   │   ├── route.ts          # GET, POST
│   │       │   │   └── [id]/
│   │       │   │       ├── route.ts      # GET, PUT, DELETE
│   │       │   ├── allergies/
│   │       │   │   ├── route.ts
│   │       │   │   └── [id]/
│   │       │   │       └── route.ts
│   │       │   └── conditions/
│   │       │       ├── route.ts
│   │       │       └── [id]/
│   │       │           └── route.ts
│   │       │
│   │       ├── reports/
│   │       │   ├── route.ts              # GET (list)
│   │       │   ├── upload/
│   │       │   │   └── route.ts          # POST
│   │       │   └── [id]/
│   │       │       ├── route.ts          # GET, DELETE
│   │       │       └── analysis/
│   │       │           └── route.ts      # GET
│   │       │
│   │       ├── ai/
│   │       │   ├── analyze-report/
│   │       │   │   └── route.ts
│   │       │   ├── symptom-check/
│   │       │   │   └── route.ts
│   │       │   └── symptom-message/
│   │       │       └── route.ts
│   │       │
│   │       ├── timeline/
│   │       │   ├── route.ts              # GET (list events)
│   │       │   └── [id]/
│   │       │       └── route.ts          # GET
│   │       │
│   │       ├── health/
│   │       │   ├── vitals/
│   │       │   │   ├── route.ts          # GET, POST
│   │       │   │   └── [id]/
│   │       │   │       └── route.ts      # PUT
│   │       │   └── summary/
│   │       │       └── route.ts          # GET
│   │       │
│   │       └── storage/
│   │           └── upload-url/
│   │               └── route.ts          # GET (presigned URL)
│   │
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── SignupForm.tsx
│   │   │   ├── ForgotPasswordForm.tsx
│   │   │   └── index.ts                  # Export all
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── ProfileSummary.tsx
│   │   │   ├── RecentReports.tsx
│   │   │   ├── RecentSessions.tsx
│   │   │   ├── SeverityAlerts.tsx
│   │   │   ├── QuickActions.tsx
│   │   │   ├── HealthSnapshot.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── UploadZone.tsx
│   │   │   ├── ReportCard.tsx
│   │   │   ├── ReportDetail.tsx
│   │   │   ├── AnalysisDisplay.tsx
│   │   │   ├── SeverityBadge.tsx
│   │   │   ├── FilePreview.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── symptom-checker/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── SeverityAlert.tsx
│   │   │   ├── EmergencyWarning.tsx
│   │   │   ├── SymptomInput.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── timeline/
│   │   │   ├── TimelineView.tsx
│   │   │   ├── EventCard.tsx
│   │   │   ├── TimelineFilter.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── profile/
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── MedicationManager.tsx
│   │   │   ├── AllergyManager.tsx
│   │   │   ├── ConditionManager.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Navigation.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── AuthLayout.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── common/
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── LoadingSkeleton.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Button.tsx
│   │   │   └── index.ts
│   │   │
│   │   └── ui/                           # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── form.tsx
│   │       ├── select.tsx
│   │       ├── dialog.tsx
│   │       ├── card.tsx
│   │       ├── progress.tsx
│   │       ├── alert.tsx
│   │       ├── badge.tsx
│   │       ├── table.tsx
│   │       └── ...
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                 # Frontend client
│   │   │   ├── server.ts                 # Backend client (service key)
│   │   │   ├── admin.ts                  # Admin operations
│   │   │   └── types.ts
│   │   │
│   │   ├── api/
│   │   │   ├── client.ts                 # Fetch wrapper
│   │   │   ├── errors.ts
│   │   │   └── interceptors.ts
│   │   │
│   │   ├── validators/
│   │   │   ├── auth.ts                   # Zod schemas
│   │   │   ├── profile.ts
│   │   │   ├── reports.ts
│   │   │   ├── symptoms.ts
│   │   │   └── common.ts
│   │   │
│   │   ├── auth/
│   │   │   ├── context.tsx
│   │   │   ├── provider.tsx
│   │   │   ├── hooks.ts
│   │   │   └── utils.ts
│   │   │
│   │   ├── storage/
│   │   │   └── bucket.ts                 # Supabase Storage helpers
│   │   │
│   │   ├── constants/
│   │   │   ├── api.ts
│   │   │   ├── severity.ts
│   │   │   ├── medical.ts
│   │   │   └── routes.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts                     # Class name merger
│   │   │   ├── formatting.ts             # Date, number formatting
│   │   │   ├── validation.ts
│   │   │   ├── errors.ts                 # Error handling
│   │   │   └── logger.ts                 # Logging utility
│   │   │
│   │   └── types/
│   │       ├── index.ts
│   │       ├── api.ts
│   │       ├── profile.ts
│   │       ├── reports.ts
│   │       ├── symptoms.ts
│   │       ├── timeline.ts
│   │       ├── health.ts
│   │       └── common.ts
│   │
│   ├── services/
│   │   ├── ai/
│   │   │   ├── reportAnalyzer.ts         # Report analysis logic
│   │   │   ├── symptomEvaluator.ts       # Symptom checking logic
│   │   │   ├── promptBuilder.ts          # Prompt construction
│   │   │   ├── responseParser.ts         # JSON response parsing
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── safety/
│   │   │   ├── severityValidator.ts      # Hybrid AI + rules
│   │   │   ├── keywordDetector.ts        # High-risk keyword checking
│   │   │   ├── rules.ts                  # Safety rules config
│   │   │   └── index.ts
│   │   │
│   │   ├── database/
│   │   │   ├── profile.ts
│   │   │   ├── reports.ts
│   │   │   ├── symptoms.ts
│   │   │   ├── timeline.ts
│   │   │   ├── alerts.ts
│   │   │   └── transactions.ts           # Multi-table updates
│   │   │
│   │   ├── file/
│   │   │   ├── upload.ts
│   │   │   ├── validation.ts
│   │   │   ├── extraction.ts             # OCR/text extraction
│   │   │   └── types.ts
│   │   │
│   │   ├── email/
│   │   │   └── templates.ts              # Email templates (future)
│   │   │
│   │   └── index.ts
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useProfile.ts
│   │   ├── useReports.ts
│   │   ├── useSymptomCheck.ts
│   │   ├── useTimeline.ts
│   │   ├── useHealth.ts
│   │   ├── useFetch.ts                   # Generic fetch hook
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── index.ts
│   │
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   ├── ProfileContext.tsx
│   │   ├── ToastContext.tsx
│   │   └── index.ts
│   │
│   ├── middleware.ts                     # Next.js middleware (auth)
│   │
│   └── env.ts                            # Environment variable validation
│
├── __tests__/
│   ├── unit/
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   │   ├── promptBuilder.test.ts
│   │   │   │   ├── responseParser.test.ts
│   │   │   │   └── safetyValidator.test.ts
│   │   │   ├── file/
│   │   │   │   └── validation.test.ts
│   │   │   └── utils/
│   │   │       ├── formatting.test.ts
│   │   │       └── validation.test.ts
│   │   ├── lib/
│   │   │   ├── validators.test.ts
│   │   │   └── utils.test.ts
│   │   └── components/
│   │       ├── LoadingSpinner.test.tsx
│   │       └── Button.test.tsx
│   │
│   ├── integration/
│   │   ├── auth.test.ts
│   │   ├── report-upload.test.ts
│   │   ├── symptom-check.test.ts
│   │   └── data-access.test.ts
│   │
│   └── fixtures/
│       ├── profile.ts
│       ├── reports.ts
│       ├── responses.ts
│       └── index.ts
│
├── docs/
│   ├── ARCHITECTURE.md                   # This file
│   ├── SETUP.md
│   ├── API.md
│   ├── TROUBLESHOOTING.md
│   └── CONTRIBUTING.md
│
└── .env.local                            # (NOT in git)
    .env.example                          # Template for .env variables
    .env.production                       # (In Vercel Secrets)
```

## Naming Conventions

### Files & Folders

**Components:**
```
✅ LoginForm.tsx         (PascalCase, .tsx extension)
❌ login-form.tsx        (kebab-case)
❌ LoginForm.jsx         (wrong extension)
```

**Services/Utilities:**
```
✅ reportAnalyzer.ts     (camelCase)
❌ ReportAnalyzer.ts     (PascalCase)
❌ report-analyzer.ts    (kebab-case)
```

**Types/Interfaces:**
```
✅ Profile.ts            (PascalCase for type files)
✅ interface Profile {}  (PascalCase for interface)
❌ profile.ts            (lowercase file)
```

**Tests:**
```
✅ LoginForm.test.tsx    (match component name + .test)
❌ test-LoginForm.tsx    (test first)
❌ LoginForm.spec.tsx    (spec vs test inconsistent)
```

**Folders:**
```
✅ components/           (lowercase, plural)
✅ api/auth/             (lowercase)
✅ __tests__/            (lowercase with dunder)
❌ Components/           (uppercase)
❌ test/                 (should be __tests__)
```

### Variables & Functions

**React Components:**
```typescript
✅ export default function LoginForm() {}       (PascalCase)
❌ export default function loginForm() {}       (camelCase)
❌ const LoginForm = () => {}                   (const, prefer function)
```

**Hooks:**
```typescript
✅ export function useAuth() {}                 (useXxx pattern)
✅ export const useReports = () => {}           (or const)
❌ export function Auth() {}                    (missing 'use' prefix)
```

**Constants:**
```typescript
✅ const MAX_FILE_SIZE = 10 * 1024 * 1024;     (UPPER_SNAKE_CASE)
✅ const HIGH_RISK_KEYWORDS = [...];
❌ const maxFileSize = 10 * 1024 * 1024;       (should be UPPER)
```

**Database Helpers:**
```typescript
✅ async function getProfile(userId: string) {}
✅ async function createReport(data: Report) {}
✅ async function updateMedication(id, data) {}
❌ async function get_profile() {}              (snake_case)
```

**Event Handlers:**
```typescript
✅ function handleSubmit() {}
✅ function onReportUpload() {}
✅ const handleClick = () => {}
❌ function submit() {}                         (missing handle/on)
❌ function submitHandler() {}                  (Handler suffix)
```

### Exports

**Index files re-export:**
```typescript
// components/auth/index.ts
export { LoginForm } from './LoginForm';
export { SignupForm } from './SignupForm';
export * from './types';

// Then import:
import { LoginForm, SignupForm } from '@/components/auth';
```

**Type exports:**
```typescript
// Prefer
export type { Profile, ProfileUpdate } from './types';

// Over
export interface Profile {}
```

## Import Path Aliases

**In tsconfig.json:**
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/services/*": ["./src/services/*"],
      "@/types/*": ["./src/types/*"]
    }
  }
}
```

**Usage:**
```typescript
✅ import { Profile } from '@/types';
✅ import { Button } from '@/components/ui';
✅ import { useAuth } from '@/hooks';
❌ import { Profile } from '../../../types';
❌ import { Button } from './../../components/ui';
```

## File Organization by Feature

For larger features, use feature folders:

```
components/
├── reports/                         # Feature folder
│   ├── UploadZone.tsx
│   ├── ReportCard.tsx
│   ├── ReportDetail.tsx
│   ├── AnalysisDisplay.tsx
│   ├── types.ts                     # Feature-specific types
│   ├── constants.ts
│   ├── __tests__/
│   │   ├── UploadZone.test.tsx
│   │   └── integration.test.ts
│   └── index.ts

services/
├── ai/                              # Feature folder
│   ├── reportAnalyzer.ts
│   ├── promptBuilder.ts
│   ├── responseParser.ts
│   ├── types.ts
│   ├── __tests__/
│   │   └── reportAnalyzer.test.ts
│   └── index.ts
```

## Database Files Organization

```
services/database/
├── profile.ts
│   ├── getProfile(userId)
│   ├── updateProfile(userId, data)
│   └── getFullProfile(userId)  // with relations
│
├── reports.ts
│   ├── createReport(data)
│   ├── getReport(reportId)
│   ├── listReports(userId)
│   └── deleteReport(reportId)
│
├── symptoms.ts
│   ├── createSession(data)
│   ├── addMessage(sessionId, message)
│   └── closeSession(sessionId)
│
├── alerts.ts
│   ├── createAlert(data)
│   └── acknowledgeAlert(alertId)
│
├── transactions.ts
│   ├── uploadAndAnalyzeReport(data)
│   └── createSymptomSessionWithMessage(data)
│
└── index.ts
```

Each file contains **only** database operations (queries, mutations) for that domain.

## API Routes Organization

```
api/
├── auth/
│   └── Operations tied to authentication
│
├── profile/
│   └── Profile read/write operations
│
├── reports/
│   └── Report-specific operations (not AI)
│
├── ai/
│   └── AI-related operations (analysis, checking)
│
├── timeline/
│   └── Timeline/history operations
│
├── health/
│   └── Vitals/health tracking operations
│
└── storage/
    └── File storage operations (URLs, access)
```

Each route file:
- Exports `GET`, `POST`, `PUT`, `DELETE` functions
- Includes input validation (Zod)
- Includes error handling
- Returns typed responses

## Testing Organization

```
__tests__/
├── unit/                           # Pure function tests
│   ├── services/
│   ├── lib/
│   └── utils/
│
├── integration/                    # API + Database tests
│   ├── auth.test.ts
│   ├── reports.test.ts
│   └── symptom-check.test.ts
│
└── fixtures/                       # Mock data
    ├── profile.ts
    └── responses.ts
```

## Configuration Files Location

```
Root/
├── tsconfig.json                   # TypeScript
├── tailwind.config.ts              # Tailwind CSS
├── next.config.js                  # Next.js
├── .eslintrc.json                  # ESLint
├── .prettierrc.json                # Prettier
├── jest.config.js                  # Jest (if testing)
└── .env.example                    # Environment template
```

These should NOT move. They're configuration standards.

---

## Summary

**Key Principles:**

1. **Colocation** — Keep files near where they're used
2. **Grouping** — Group by feature, not by type
3. **Consistency** — Follow naming conventions everywhere
4. **Clarity** — Names should be obvious without context
5. **Testability** — Make testing easy by separating concerns

This structure scales from MVP (8 modules) to a full platform.
