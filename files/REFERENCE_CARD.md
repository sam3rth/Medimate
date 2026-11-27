# Medimate Architecture — One-Page Reference Card

## SYSTEM AT A GLANCE

```
┌─ FRONTEND (Next.js + React) ─────────────┐
│ Auth Pages │ Dashboard │ Reports │        │
│ Symptoms  │ Timeline  │ Profile │        │
└─────────────────────────────────────────┘
            ↓ HTTPS
┌─ API LAYER (Next.js Routes) ─────────────┐
│ /auth   /profile   /reports              │
│ /ai     /timeline  /health               │
└─────────────────────────────────────────┘
            ↓
┌─ SERVICE LAYER ──────────────────────────┐
│ reportAnalyzer  │  symptomEvaluator      │
│ promptBuilder   │  safetyValidator       │
│ database/*      │  file/*                │
└─────────────────────────────────────────┘
      ↙         ↓         ↘
  SUPABASE   GEMINI   STORAGE
 PostgreSQL  Vision   Medical
   + RLS     API      Reports
```

---

## CORE ENTITIES & RELATIONSHIPS

```
users (Supabase Auth)
  ├── profiles (1:1)
  ├── medical_reports (1:N)
  │   └── report_analyses (1:1)
  ├── symptom_sessions (1:N)
  │   └── symptom_messages (1:N)
  ├── medications (1:N)
  ├── allergies (1:N)
  ├── chronic_conditions (1:N)
  ├── severity_alerts (1:N)
  ├── timeline_events (1:N)
  └── ai_logs (1:N)
```

---

## SEVERITY LEVELS

| Level | Trigger | User Action | System Action |
|-------|---------|-------------|---------------|
| **LOW** | Minor symptoms | Monitor | No alert |
| **MODERATE** | Notable symptoms | Call doctor within 24h | Create alert |
| **HIGH** | Serious symptoms | ⚠️ Call doctor TODAY | Full-screen warning |
| **EMERGENCY** | Life-threatening | 🚨 CALL 911 | Cannot dismiss |

---

## SAFETY RULES (Hybrid AI + Rule-Based)

```
Rule-Based (Always Fires):
├─ Emergency Keywords → EMERGENCY
│  (chest pain, can't breathe, suicide, seizure, etc.)
├─ High-Risk Keywords → HIGH
│  (fever 103+, severe pain, etc.)
├─ Symptom Combinations → HIGH/MODERATE
│  (fever + headache + stiff neck → HIGH)
└─ Patient Risk Factors → Escalate
   (age 70+, heart disease, etc.)

AI Layer (Contextual):
├─ Build prompt with user profile + history
├─ Call Gemini API
├─ Parse structured JSON response
└─ Validate against rules

Validation:
├─ Did rules detect emergency? → Override AI
├─ Does user have risk factors? → Escalate
├─ Are allergies mentioned? → Add warning
└─ Return final validated response
```

---

## API ENDPOINTS (MVP)

### Authentication
```
POST   /api/auth/signup       { email, password, fullName }
POST   /api/auth/login        { email, password }
POST   /api/auth/logout       {}
POST   /api/auth/refresh      {}
```

### Profile
```
GET    /api/profile
PUT    /api/profile           { fullName, age, gender, ... }
POST   /api/profile/medications    { medicationName, ... }
GET    /api/profile/medications
POST   /api/profile/allergies      { allergen, severity, ... }
GET    /api/profile/allergies
POST   /api/profile/conditions     { conditionName, ... }
GET    /api/profile/conditions
```

### Reports
```
POST   /api/reports/upload    FormData { file, reportType }
GET    /api/reports           ?page=1&limit=10
GET    /api/reports/{id}
DELETE /api/reports/{id}
```

### AI Services
```
POST   /api/ai/analyze-report    { reportId }
POST   /api/ai/symptom-check     { symptoms, sessionId? }
POST   /api/ai/symptom-check/message  { sessionId, userMessage }
```

### Timeline & Health
```
GET    /api/timeline          ?page=1&eventType=REPORT_UPLOADED
GET    /api/health/vitals     ?days=30
POST   /api/health/vitals     { weight, bloodPressure, ... }
```

---

## DATABASE SCHEMA (Core Tables)

```sql
profiles
├── id, user_id, full_name, age, gender, blood_group
├── weight_kg, height_cm, emergency_contact_*
└── profile_complete, created_at, updated_at

medical_reports
├── id, user_id, filename, file_path, mime_type
├── report_type, report_date, uploaded_at
├── extraction_status, extracted_text
├── analysis_status
└── Relationships: report_analyses (1:1)

report_analyses
├── id, report_id, user_id
├── summary, abnormal_findings[], normal_findings[]
├── overall_severity (LOW/MODERATE/HIGH/EMERGENCY)
├── recommendation, requires_doctor_visit
└── analysis_completed_at

symptom_sessions
├── id, user_id, initial_symptom
├── session_status (ACTIVE/CLOSED/ESCALATED)
├── detected_severity, possible_conditions[]
├── requires_immediate_attention
└── started_at, closed_at
└── Relationships: symptom_messages (1:N)

symptom_messages
├── id, session_id, user_id
├── message_type (USER/ASSISTANT), content
└── created_at

severity_alerts
├── id, user_id, alert_severity (HIGH/EMERGENCY)
├── alert_message, description
├── source_type (SYMPTOM/REPORT/MANUAL), source_id
├── triggered_by_rule, triggered_by_ai
├── acknowledged_at, action_taken
└── created_at

timeline_events
├── id, user_id, event_type
├── event_title, event_description
├── report_id, session_id, alert_id (foreign keys)
├── event_date, is_important, tags[]
└── created_at

medications, allergies, chronic_conditions
├── id, user_id
├── [specific fields for each]
└── created_at, updated_at
```

---

## FOLDER STRUCTURE

```
src/
├── app/
│   ├── (auth)/ → login, signup, forgot-password
│   ├── (protected)/ → dashboard, profile, reports, symptoms, timeline
│   └── api/ → /auth/, /profile/, /reports/, /ai/, /timeline/, /health/
├── components/
│   ├── auth/ → LoginForm, SignupForm
│   ├── dashboard/ → DashboardLayout, ProfileSummary, RecentReports
│   ├── reports/ → UploadZone, ReportDetail, AnalysisDisplay
│   ├── symptom-checker/ → ChatInterface, SeverityAlert
│   ├── timeline/ → TimelineView, EventCard
│   ├── layout/ → Header, Navigation, Sidebar
│   └── common/ → LoadingSpinner, EmptyState, ErrorBoundary
├── lib/
│   ├── supabase/ → client.ts, server.ts
│   ├── validators/ → auth.ts, profile.ts, reports.ts
│   ├── api/ → client.ts, errors.ts
│   ├── auth/ → context.tsx, hooks.ts
│   ├── utils/ → cn.ts, formatting.ts, errors.ts
│   └── types/ → all TypeScript interfaces
├── services/
│   ├── ai/ → reportAnalyzer.ts, symptomEvaluator.ts, promptBuilder.ts
│   ├── safety/ → severityValidator.ts, keywordDetector.ts
│   ├── database/ → profile.ts, reports.ts, symptoms.ts
│   └── file/ → upload.ts, validation.ts
├── hooks/ → useAuth, useProfile, useReports, useSymptomCheck
├── contexts/ → AuthContext, ProfileContext
└── middleware.ts
```

---

## TECH STACK

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14+ / React 18+ / TypeScript / Tailwind CSS / shadcn/ui |
| **Backend** | Next.js API Routes / TypeScript |
| **Database** | Supabase PostgreSQL + RLS |
| **Auth** | Supabase Auth (JWT-based) |
| **Storage** | Supabase Storage (S3-compatible) |
| **AI** | Google Gemini API (Pro + Vision) |
| **Validation** | Zod schemas |
| **State** | Zustand / React Context |
| **Deployment** | Vercel |

---

## IMPLEMENTATION PHASES

| Phase | Focus | Duration | Status |
|-------|-------|----------|--------|
| **1** | Setup & DB | Days 1-2 | 📋 Design (CURRENT) |
| **2** | Core Backend | Days 3-4 | ⏳ Next |
| **3** | Features | Days 5-7 | ⏳ Pending |
| **4** | Polish | Days 8+ | ⏳ Pending |

---

## KEY DESIGN DECISIONS

**1. Hybrid Safety Layer**
- Rule-based checks run first (deterministic)
- AI provides context-aware assessment
- Validation layer ensures both agree
- Rules override AI on critical items

**2. Modular Service Layer**
- All AI logic in `services/ai/`
- All safety validation in `services/safety/`
- All database logic in `services/database/`
- Never scatter business logic across components

**3. RLS at Database Level**
- Privacy enforced by database, not application
- Impossible to accidentally expose other users' data
- Policies: `WHERE auth.uid() = user_id`

**4. Async File Processing**
- Frontend polls `/api/reports/{id}` for status
- Backend updates `extraction_status` and `analysis_status`
- User sees loading state during processing

**5. Structured JSON from Gemini**
- Request JSON output format
- Parse with safety validation
- Prevents unstructured/unsafe responses

---

## AUTHENTICATION FLOW

```
User Login
  ↓
POST /api/auth/login { email, password }
  ↓
Call Supabase Auth
  ↓
Supabase creates JWT token
  ↓
Return token to frontend
  ↓
Store in localStorage
  ↓
Next request: Authorization: Bearer {JWT}
  ↓
Middleware verifies JWT signature
  ↓
Extract user_id from token
  ↓
RLS policies enforce data access
```

---

## REPORT ANALYSIS FLOW

```
User uploads PDF/JPG/PNG
  ↓
Frontend: Validate size, MIME type
  ↓
POST /api/reports/upload (FormData)
  ↓
Backend: Validate MIME (magic bytes)
  ↓
Store in Supabase Storage
  ↓
Create medical_reports record
  ↓
Frontend polls /api/reports/{id}
  ↓
Background: Extract text (OCR)
  ↓
Background: POST /api/ai/analyze-report
  ↓
Build prompt with user profile
  ↓
Call Gemini Vision API
  ↓
Parse JSON response
  ↓
Run safety validation
  ↓
Create report_analyses record
  ↓
Frontend: Display analysis + severity badge
```

---

## SYMPTOM CHECK FLOW

```
User: "I have chest pain"
  ↓
Check emergency keywords
  ↓
"chest pain" found
  ↓
Return EMERGENCY response immediately
  ↓
"CALL 911 IMMEDIATELY"
  ↓
User must call 911
  ↓
(AI never called)
```

**OR if not emergency:**
```
Get user profile + medications + allergies
  ↓
Build conversation-aware prompt
  ↓
Call Gemini API
  ↓
Parse response (symptoms, severity, actions)
  ↓
Validate against safety rules
  ↓
Check if user has risk factors
  ↓
Escalate if needed
  ↓
Create severity_alert if HIGH/EMERGENCY
  ↓
Save symptom_messages to DB
  ↓
Return to user for conversation
```

---

## SECURITY MEASURES

```
Frontend:
├─ HTTPS only (Vercel enforces)
├─ JWT in Authorization header
├─ XSS protection (React auto-escapes)
└─ CSRF tokens (if forms used)

Backend:
├─ Middleware verifies JWT
├─ RLS policies enforce user isolation
├─ Input validation (Zod schemas)
├─ No sensitive data in logs
└─ Rate limiting on endpoints

Database:
├─ Row-Level Security policies
├─ Encryption at rest
├─ Backups enabled
└─ Audit logging

Storage:
├─ Private bucket (not public)
├─ Temporary access tokens
├─ File signature validation
└─ MIME type validation
```

---

## TESTING STRATEGY

```
Unit Tests:
├─ Services (reportAnalyzer, safetyValidator)
├─ Utilities (formatting, validation)
└─ Components (Button, LoadingSpinner)

Integration Tests:
├─ Auth flow (signup → login → access)
├─ Report upload → analysis
├─ Symptom check → severity detection
└─ Data access (RLS enforcement)

Manual Testing:
├─ Emergency symptoms escalation
├─ File upload validation
├─ UI responsiveness
└─ Error handling
```

---

## ERROR HANDLING STANDARD

```json
{
  "error": "User not found",
  "code": "USER_NOT_FOUND",
  "status": 404,
  "timestamp": "2025-01-15T10:30:00Z",
  "path": "/api/profile"
}
```

**Error Codes:**
- 400: VALIDATION_ERROR
- 401: UNAUTHORIZED
- 403: FORBIDDEN
- 404: NOT_FOUND
- 409: CONFLICT
- 429: RATE_LIMITED
- 500: INTERNAL_SERVER_ERROR

---

## MONITORING & METRICS

```
Logs:
├─ Vercel Function logs (requests/responses)
├─ Supabase Logs (database activity)
├─ ai_logs table (Gemini requests)
└─ Sentry (error tracking, optional)

Metrics:
├─ alerts.created (by severity)
├─ ai.severity_override_rate
├─ user_safety.emergency_calls
└─ API latency, error rates

Never Log:
├─ Passwords
├─ API keys
├─ Medical data
└─ PII
```

---

## DEPLOYMENT CHECKLIST

- [ ] Database schema deployed
- [ ] RLS policies enabled
- [ ] Storage bucket created
- [ ] Environment variables in Vercel Secrets
- [ ] GitHub repo created
- [ ] Vercel project connected
- [ ] API keys secured (no hardcoded values)
- [ ] Error tracking enabled (optional)
- [ ] HTTPS enforced
- [ ] Rate limiting configured

---

**Document Updated:** May 2026  
**Status:** Architecture Complete → Ready for Phase 2 Implementation
