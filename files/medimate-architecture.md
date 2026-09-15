# Medimate MVP — Complete System Architecture

**Status:** Design Phase (Pre-Implementation)  
**Last Updated:** May 2026  
**Focus:** Production-grade healthcare AI companion with emphasis on safety, scalability, and medical data privacy

---

## TABLE OF CONTENTS

1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Diagram](#architecture-diagram)
4. [Database Schema Design](#database-schema-design)
5. [Security Architecture](#security-architecture)
6. [API Architecture](#api-architecture)
7. [AI Orchestration Layer](#ai-orchestration-layer)
8. [File Upload & Processing Pipeline](#file-upload--processing-pipeline)
9. [Frontend Component Architecture](#frontend-component-architecture)
10. [Data Flow Diagrams](#data-flow-diagrams)
11. [Setup Instructions](#setup-instructions)
12. [Deployment Strategy](#deployment-strategy)
13. [Testing Strategy](#testing-strategy)
14. [Risk Analysis & Mitigation](#risk-analysis--mitigation)

---

## SYSTEM OVERVIEW

### What is Medimate?

Medimate is an **AI-powered personal health companion** that:

- ✅ Securely stores medical records
- ✅ Helps users understand health reports
- ✅ Tracks symptoms over time
- ✅ Provides context-aware health guidance
- ✅ Maintains a personal health timeline

### What Medimate is NOT

- ❌ A replacement for licensed physicians
- ❌ A diagnostic tool
- ❌ A prescription service
- ❌ A telemedicine platform
- ❌ A certainty-based medical advisor

### Core Safety Principles

1. **No definitive diagnosis** — AI identifies *possible* causes, not diagnoses
2. **Hybrid safety layer** — AI + rule-based emergency detection (not AI-only)
3. **Medical context** — All AI evaluations use user profile + history
4. **Professional escalation** — Clear recommendations for doctor visits
5. **Emergency protocols** — Automatic HIGH/EMERGENCY alerts for critical symptoms

---

## TECHNOLOGY STACK

### Frontend (Client-side)

```
Next.js 14+ (App Router)
├── TypeScript (strict mode)
├── React 18+
├── Tailwind CSS 3+
├── shadcn/ui (component library)
├── Zustand (state management)
├── TanStack Query (data fetching)
├── Zod (form validation)
└── date-fns (date handling)
```

**Why this stack:**
- Next.js App Router: server components, API routes, built-in optimization
- TypeScript: catch errors at compile-time
- shadcn/ui: accessible, unstyled-by-default components
- Zustand: lightweight, performant state management
- TanStack Query: handles caching, background sync, retries
- Zod: runtime type validation (crucial for untrusted data)

### Backend (Server-side)

```
Next.js API Routes (TypeScript)
├── Middleware (auth, CORS, rate limiting)
├── API routes (/api/*)
├── Route handlers with validation
├── Error handling & logging
└── Database transactions
```

**Why API routes instead of separate backend:**
- Single deployment (Vercel)
- Shared TypeScript types between client and server
- Integrated with Next.js middleware
- Easier authentication context

### Database

```
Supabase (PostgreSQL 15+)
├── Relational schema (normalized)
├── Row-Level Security (RLS) policies
├── Full-text search indexes
├── Materialized views (for analytics)
└── Audit logging tables
```

**Why PostgreSQL via Supabase:**
- ACID guarantees (critical for medical data)
- RLS (native privacy layer)
- Relational integrity (foreign keys, constraints)
- Managed (no DevOps overhead)

### Authentication & Authorization

```
Supabase Auth (JWT-based)
├── Email/password authentication
├── Google OAuth 2.0 (optional)
├── Session management
├── Row-Level Security enforcement
└── Audit logging
```

### File Storage

```
Supabase Storage (S3-compatible)
├── Secure bucket for medical reports
├── MIME type validation
├── Access tokens (temporary, scoped)
└── Virus scanning (via Lambda)
```

### AI System

```
Google Gemini API (gemini-pro-vision for image analysis)
├── Prompt engineering for medical context
├── Structured JSON output parsing
├── Safety filtering
├── Token counting (cost optimization)
└── Fallback handling
```

**Why Gemini:**
- Vision capabilities (for report analysis)
- Structured output (JSON mode)
- Cost-effective
- Good for medical context understanding

### Deployment

```
Vercel (Next.js native)
├── Automatic deployments from git
├── Edge Functions (optional, for rate limiting)
├── Analytics
├── Preview deployments
└── Environment secrets management
```

---

## ARCHITECTURE DIAGRAM

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER BROWSER                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Next.js Frontend (React Components)              │  │
│  │  - Auth Pages (Login/Signup)                             │  │
│  │  - Dashboard                                              │  │
│  │  - Report Upload UI                                      │  │
│  │  - Symptom Checker Chat                                  │  │
│  │  - Health Timeline                                       │  │
│  │  - Profile Management                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                           │ HTTPS
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    VERCEL (Deployment)                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │    Next.js Server (TypeScript, API Routes)               │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Middleware Layer                                  │  │  │
│  │  │  - Auth verification (Supabase JWT)               │  │  │
│  │  │  - CORS enforcement                               │  │  │
│  │  │  - Rate limiting                                  │  │  │
│  │  │  - Request logging                                │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                     │                                      │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  API Routes (/api/*)                               │  │  │
│  │  │  ├─ /auth/* (login, signup, logout)              │  │  │
│  │  │  ├─ /profile/* (get, update)                      │  │  │
│  │  │  ├─ /reports/* (upload, list, delete)            │  │  │
│  │  │  ├─ /ai/analyze-report (Gemini call)             │  │  │
│  │  │  ├─ /ai/symptom-check (Gemini + safety rules)    │  │  │
│  │  │  ├─ /timeline/* (fetch events)                    │  │  │
│  │  │  └─ /health/* (vitals tracking)                   │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                     │                                      │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Service Layer (Business Logic)                    │  │  │
│  │  │  ├─ AI Orchestration                               │  │  │
│  │  │  ├─ Prompt Builders                                │  │  │
│  │  │  ├─ Safety Validators (Hybrid AI + Rules)         │  │  │
│  │  │  ├─ Report Processors                              │  │  │
│  │  │  └─ Data Validators (Zod schemas)                 │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                     │                                      │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Database Layer (Utilities)                        │  │  │
│  │  │  ├─ Supabase client initialization                 │  │  │
│  │  │  ├─ Type-safe query builders                       │  │  │
│  │  │  ├─ Transaction handlers                           │  │  │
│  │  │  └─ Error handling                                 │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
    ┌─────────────┐   ┌──────────────┐   ┌──────────────────┐
    │  Supabase   │   │ Supabase     │   │ Google Gemini    │
    │  PostgreSQL │   │ Storage      │   │ API              │
    │  (Database) │   │ (Files)      │   │ (AI Models)      │
    └─────────────┘   └──────────────┘   └──────────────────┘
         │                    │
         ▼                    ▼
    ┌──────────────────────────────────┐
    │  Supabase Auth (JWT tokens)      │
    └──────────────────────────────────┘
```

---

## DATABASE SCHEMA DESIGN

### Core Tables & Relationships

```sql
/* ============================================
   USERS & AUTHENTICATION
   ============================================ */

-- Managed by Supabase Auth
-- DO NOT manually insert into this table
-- Supabase Auth creates users automatically

/* ============================================
   PROFILES & PERSONAL HEALTH DATA
   ============================================ */

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Personal Information
  full_name TEXT NOT NULL,
  age INT NOT NULL CHECK (age > 0 AND age < 150),
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other', 'Prefer not to say')),
  blood_group TEXT CHECK (blood_group IN ('O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-')),
  
  -- Physical Measurements
  weight_kg DECIMAL(6,2),
  height_cm DECIMAL(6,2),
  
  -- Contact Information
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  
  -- Metadata
  profile_complete BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_phone CHECK (emergency_contact_phone ~ '^\+?[0-9\s\-()]+$' OR emergency_contact_phone IS NULL)
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);

/* Medications Table */
CREATE TABLE medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  medication_name TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL, -- e.g., "Once daily", "Twice daily"
  start_date DATE NOT NULL,
  end_date DATE,
  reason TEXT, -- Why prescribed
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_medications_user_id ON medications(user_id);

/* Allergies Table */
CREATE TABLE allergies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  allergen TEXT NOT NULL,
  reaction_type TEXT NOT NULL, -- e.g., "Rash", "Anaphylaxis", "Mild itching"
  severity TEXT NOT NULL CHECK (severity IN ('Mild', 'Moderate', 'Severe', 'Life-threatening')),
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_allergies_user_id ON allergies(user_id);

/* Chronic Conditions Table */
CREATE TABLE chronic_conditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  condition_name TEXT NOT NULL,
  diagnosis_date DATE,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive', 'Remission')),
  managed_by_doctor TEXT, -- Doctor's name
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_chronic_conditions_user_id ON chronic_conditions(user_id);

/* ============================================
   MEDICAL REPORTS & ANALYSIS
   ============================================ */

CREATE TABLE medical_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- File Information
  filename TEXT NOT NULL,
  file_path TEXT NOT NULL, -- Supabase Storage path
  file_size_bytes INT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  
  -- Metadata
  report_type TEXT NOT NULL, -- e.g., "Blood Test", "X-Ray", "ECG", "General"
  report_date DATE, -- When the report was generated (extracted from file if possible)
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Processing Status
  extraction_status TEXT DEFAULT 'PENDING' CHECK (extraction_status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED')),
  extraction_error TEXT, -- Error message if extraction failed
  extracted_text TEXT, -- OCR/extracted text from report
  
  analysis_status TEXT DEFAULT 'PENDING' CHECK (analysis_status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_medical_reports_user_id ON medical_reports(user_id);
CREATE INDEX idx_medical_reports_analysis_status ON medical_reports(analysis_status);

/* Report Analysis Results */
CREATE TABLE report_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL UNIQUE REFERENCES medical_reports(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- AI Analysis Results
  summary TEXT NOT NULL, -- Plain English summary
  abnormal_findings TEXT[], -- Array of concerning findings
  normal_findings TEXT[], -- Array of normal values
  
  -- Safety Assessment
  overall_severity TEXT NOT NULL CHECK (overall_severity IN ('LOW', 'MODERATE', 'HIGH', 'EMERGENCY')),
  recommendation TEXT NOT NULL, -- Next steps recommended
  requires_doctor_visit BOOLEAN DEFAULT FALSE,
  
  -- Metadata
  analysis_model TEXT DEFAULT 'gemini-pro-vision',
  tokens_used INT,
  analysis_completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_report_analyses_user_id ON report_analyses(user_id);
CREATE INDEX idx_report_analyses_report_id ON report_analyses(report_id);

/* ============================================
   SYMPTOM TRACKING & CHAT
   ============================================ */

CREATE TABLE symptom_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Session Metadata
  initial_symptom TEXT NOT NULL, -- What the user started with
  session_status TEXT DEFAULT 'ACTIVE' CHECK (session_status IN ('ACTIVE', 'CLOSED', 'ESCALATED')),
  
  -- Severity Assessment
  detected_severity TEXT DEFAULT 'PENDING' CHECK (detected_severity IN ('PENDING', 'LOW', 'MODERATE', 'HIGH', 'EMERGENCY')),
  severity_trigger TEXT, -- Which rule triggered HIGH/EMERGENCY
  
  -- Assessment Results
  possible_conditions TEXT[], -- AI identified possible causes (NOT diagnoses)
  recommended_actions TEXT[], -- What the user should do
  requires_immediate_medical_attention BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  closed_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_symptom_sessions_user_id ON symptom_sessions(user_id);
CREATE INDEX idx_symptom_sessions_status ON symptom_sessions(session_status);

/* Chat Messages in Symptom Session */
CREATE TABLE symptom_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES symptom_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Message Content
  message_type TEXT NOT NULL CHECK (message_type IN ('USER', 'ASSISTANT')),
  content TEXT NOT NULL,
  
  -- AI Metadata (for ASSISTANT messages)
  model_used TEXT, -- e.g., 'gemini-pro'
  tokens_used INT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_symptom_messages_session_id ON symptom_messages(session_id);
CREATE INDEX idx_symptom_messages_user_id ON symptom_messages(user_id);

/* ============================================
   SAFETY ALERTS & SEVERITY TRACKING
   ============================================ */

CREATE TABLE severity_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Alert Source
  source_type TEXT NOT NULL CHECK (source_type IN ('SYMPTOM_SESSION', 'REPORT_ANALYSIS', 'MANUAL')),
  source_id UUID, -- Reference to session_id or report_id
  
  -- Alert Details
  alert_severity TEXT NOT NULL CHECK (alert_severity IN ('HIGH', 'EMERGENCY')),
  alert_message TEXT NOT NULL,
  description TEXT,
  
  -- Trigger Information
  triggered_by_rule TEXT, -- Which safety rule triggered this
  triggered_by_ai_assessment BOOLEAN DEFAULT FALSE,
  
  -- Action Tracking
  acknowledged_at TIMESTAMP WITH TIME ZONE,
  acknowledged_by_user BOOLEAN DEFAULT FALSE,
  action_taken TEXT, -- What user did (e.g., "Called doctor", "Went to ER")
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_severity_alerts_user_id ON severity_alerts(user_id);
CREATE INDEX idx_severity_alerts_created_at ON severity_alerts(created_at);

/* ============================================
   HEALTH TIMELINE & HISTORY
   ============================================ */

CREATE TABLE timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Event Details
  event_type TEXT NOT NULL CHECK (event_type IN (
    'REPORT_UPLOADED', 'REPORT_ANALYZED', 'SYMPTOM_SESSION',
    'SEVERITY_ALERT', 'MEDICATION_ADDED', 'MEDICATION_UPDATED',
    'CONDITION_ADDED', 'ALLERGY_ADDED', 'PROFILE_UPDATED'
  )),
  
  event_title TEXT NOT NULL,
  event_description TEXT,
  
  -- Reference IDs (depending on event_type)
  report_id UUID REFERENCES medical_reports(id) ON DELETE SET NULL,
  session_id UUID REFERENCES symptom_sessions(id) ON DELETE SET NULL,
  alert_id UUID REFERENCES severity_alerts(id) ON DELETE SET NULL,
  
  -- Metadata
  event_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_important BOOLEAN DEFAULT FALSE,
  tags TEXT[], -- For filtering (e.g., ['blood-test', 'labs'])
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_timeline_events_user_id ON timeline_events(user_id);
CREATE INDEX idx_timeline_events_event_date ON timeline_events(event_date DESC);
CREATE INDEX idx_timeline_events_event_type ON timeline_events(event_type);

/* ============================================
   AI LOGGING & MONITORING
   ============================================ */

CREATE TABLE ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Request Details
  request_type TEXT NOT NULL CHECK (request_type IN ('REPORT_ANALYSIS', 'SYMPTOM_CHECK', 'GENERAL')),
  model_used TEXT NOT NULL, -- e.g., 'gemini-pro', 'gemini-pro-vision'
  
  -- Prompt & Response
  prompt_tokens INT NOT NULL,
  completion_tokens INT NOT NULL,
  total_tokens INT NOT NULL,
  
  -- Metadata
  request_success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  response_time_ms INT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_ai_logs_user_id ON ai_logs(user_id);
CREATE INDEX idx_ai_logs_created_at ON ai_logs(created_at);

/* ============================================
   ROW-LEVEL SECURITY POLICIES
   ============================================ */

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE allergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE chronic_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE severity_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_logs ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profiles"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profiles"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Similar policies for other tables
CREATE POLICY "Users can view own medications"
  ON medications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own allergies"
  ON allergies FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own conditions"
  ON chronic_conditions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own reports"
  ON medical_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own analyses"
  ON report_analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own symptom sessions"
  ON symptom_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own symptom messages"
  ON symptom_messages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own alerts"
  ON severity_alerts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own timeline"
  ON timeline_events FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can log AI requests"
  ON ai_logs FOR INSERT
  WITH CHECK (true);
```

### Schema Explanation

#### Why This Structure?

1. **Normalized Design**
   - No data duplication
   - `medications`, `allergies`, `chronic_conditions` are separate tables (not JSON)
   - Easier to query, update, and maintain

2. **Referential Integrity**
   - All foreign keys reference `auth.users(id)`
   - Cascading deletes clean up related data
   - Constraints prevent inconsistent states

3. **Audit Trail**
   - Every table has `created_at` and `updated_at`
   - `timeline_events` provides chronological history
   - `ai_logs` tracks all AI requests for debugging

4. **Row-Level Security**
   - RLS policies enforce user privacy at database level
   - No way to accidentally expose user data
   - Policies are enforced regardless of app logic

5. **Status Tracking**
   - `extraction_status`, `analysis_status` track async processes
   - `session_status` prevents operating on closed sessions
   - `alert_acknowledged` tracks user acknowledgment

6. **Safety Emphasis**
   - `severity_alerts` table separates concerns from sessions
   - `triggered_by_rule` and `triggered_by_ai_assessment` distinguish rule-based vs AI
   - Hybrid approach logged explicitly

---

## SECURITY ARCHITECTURE

### 1. Authentication Flow

```
User → Login Form → Supabase Auth (email/password or OAuth)
                         ↓
                  JWT Token Created
                         ↓
  Stored in Browser (HttpOnly Cookie if possible)
  OR localStorage with XSS protection
                         ↓
  Every API request includes JWT in Authorization header
                         ↓
  Next.js Middleware verifies JWT signature
                         ↓
  Valid → Continue | Invalid → Redirect to login
```

**Security measures:**
- Passwords never transmitted to our server (Supabase handles)
- JWT signed by Supabase (can't be forged)
- Token expiration (hourly refresh)
- HTTPS only (enforced by Vercel)

### 2. Authorization

```
Frontend:
  1. Check JWT claims
  2. Redirect unauthenticated users to login
  3. Show loading states during validation

Backend:
  1. Middleware verifies JWT on every request
  2. Extract user_id from token
  3. RLS policies enforce data access
  4. API returns 403 Forbidden if user tries to access others' data
```

### 3. Data Protection

#### In Transit
- HTTPS/TLS 1.3 (enforced by Vercel)
- API calls encrypted
- File uploads encrypted

#### At Rest
- Database encryption (Supabase default)
- Storage bucket encryption (Supabase default)
- Secrets in environment variables (never in code)

#### Sensitive Data
- Never log medical data
- Never log Gemini API keys
- Scrub PII from error messages
- Hash sensitive identifiers

### 4. File Upload Security

```
Frontend:
  1. Validate file type (MIME type check)
  2. Validate file size (max 10MB)
  3. Show upload progress
  4. Encrypt before transmission (HTTPS)

Backend:
  1. Verify file signature (magic bytes)
  2. Re-validate MIME type
  3. Scan for malware (optional: ClamAV)
  4. Store in scoped bucket
  5. Generate temporary access tokens
  6. Expire tokens after 1 hour

Frontend:
  1. Use temporary token to retrieve file
  2. Display in secure iframe
  3. Delete token after use
```

### 5. API Key Management

```
Supabase:
  - Service key stored in Vercel environment (SUPABASE_SERVICE_KEY)
  - Anon key stored in Vercel environment (SUPABASE_ANON_KEY)
  - Keys have specific permissions via RLS

Gemini:
  - API key stored in Vercel environment (GEMINI_API_KEY)
  - NEVER exposed to frontend
  - Used only in server-side API routes
  - Rate limited per user (prevent abuse)

Environment Variables (.env.local):
  ❌ Never committed to git
  ✅ Managed by Vercel Secrets
  ✅ Rotated periodically
```

### 6. Input Validation

```
Frontend:
  1. Zod schema validation
  2. Type checking (TypeScript)
  3. HTML input constraints
  4. XSS protection (React auto-escapes)

Backend:
  1. Zod schema validation (again!)
  2. MIME type validation
  3. File size validation
  4. Database constraint validation
  5. SQL injection prevention (parameterized queries)
```

### 7. Rate Limiting

```
API Endpoints:
  - Authentication: 5 requests/minute per IP
  - Report upload: 10 requests/hour per user
  - Symptom check: 30 requests/hour per user
  - General: 100 requests/minute per user

Implementation:
  - Vercel Edge Functions (geo-distributed)
  - Redis cache for rate limit counters
  - Return 429 Too Many Requests when exceeded
```

### 8. Logging & Monitoring

```
Logs stored in:
  - Vercel Logs (request/response logs)
  - Supabase Logs (database activity)
  - Custom ai_logs table (AI request tracking)

Never logged:
  - Passwords
  - API keys
  - Medical data
  - Personally identifiable information (PII)

Monitored:
  - Failed authentication attempts
  - Unusual access patterns
  - High severity alerts
  - AI request failures
  - Storage quota usage
```

---

## API ARCHITECTURE

### REST API Design

```
Base URL: https://medimate.app/api

Authentication: Bearer {JWT_TOKEN}
Response format: JSON
Error format: { error: string, code: string, status: number }
```

### API Endpoints (MVP)

#### Authentication

```
POST /api/auth/signup
  Input: { email, password, fullName }
  Output: { user, session }

POST /api/auth/login
  Input: { email, password }
  Output: { user, session }

POST /api/auth/logout
  Output: { success: true }

POST /api/auth/refresh
  Output: { session }
```

#### Profile Management

```
GET /api/profile
  Output: { profile, medications, allergies, conditions }

PUT /api/profile
  Input: { fullName, age, gender, bloodGroup, weight, height }
  Output: { profile }

POST /api/profile/medications
  Input: { medicationName, dosage, frequency, startDate, endDate }
  Output: { medication }

GET /api/profile/medications
  Output: { medications[] }

DELETE /api/profile/medications/{id}
  Output: { success: true }

POST /api/profile/allergies
  Input: { allergen, reactionType, severity }
  Output: { allergy }

GET /api/profile/allergies
  Output: { allergies[] }

POST /api/profile/conditions
  Input: { conditionName, diagnosisDate, status }
  Output: { condition }

GET /api/profile/conditions
  Output: { conditions[] }
```

#### Medical Reports

```
POST /api/reports/upload
  Input: FormData { file, reportType, reportDate }
  Output: { reportId, status, uploadedAt }

GET /api/reports
  Query: { page, limit, reportType }
  Output: { reports[], total, page, limit }

GET /api/reports/{id}
  Output: { report, analysis }

DELETE /api/reports/{id}
  Output: { success: true }
```

#### AI Services

```
POST /api/ai/analyze-report
  Input: { reportId }
  Output: { analysis }

POST /api/ai/symptom-check
  Input: { symptoms, sessionId? }
  Output: {
    sessionId,
    message,
    severity,
    requiresImmediate,
    followUpQuestions
  }

POST /api/ai/symptom-check/message
  Input: { sessionId, userMessage }
  Output: {
    assistantMessage,
    severity,
    requiresImmediate
  }
```

#### Timeline

```
GET /api/timeline
  Query: { page, limit, eventType, startDate, endDate }
  Output: { events[], total }

GET /api/timeline/{id}
  Output: { event }
```

#### Health Tracking

```
POST /api/health/vitals
  Input: { weight?, bloodPressure?, heartRate?, bloodSugar? }
  Output: { vital }

GET /api/health/vitals
  Query: { days }
  Output: { vitals[] }
```

### Error Handling Standard

```json
{
  "error": "User not found",
  "code": "USER_NOT_FOUND",
  "status": 404,
  "timestamp": "2025-01-15T10:30:00Z",
  "path": "/api/profile",
  "requestId": "req_abc123def456"
}
```

**Error codes:**
- `UNAUTHORIZED` (401)
- `FORBIDDEN` (403)
- `NOT_FOUND` (404)
- `VALIDATION_ERROR` (400)
- `CONFLICT` (409)
- `RATE_LIMITED` (429)
- `INTERNAL_SERVER_ERROR` (500)

### Request/Response Types (TypeScript)

```typescript
// Base response wrapper
interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

interface ApiError {
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

// Profile types
interface Profile {
  id: string;
  userId: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup?: string;
  weightKg?: number;
  heightCm?: number;
  profileComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

// Report types
interface MedicalReport {
  id: string;
  userId: string;
  filename: string;
  reportType: string;
  reportDate?: string;
  uploadedAt: string;
  extractionStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  analysisStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
}

interface ReportAnalysis {
  id: string;
  reportId: string;
  summary: string;
  abnormalFindings: string[];
  normalFindings: string[];
  overallSeverity: 'LOW' | 'MODERATE' | 'HIGH' | 'EMERGENCY';
  recommendation: string;
  requiresDoctorVisit: boolean;
  analysisCompletedAt: string;
}

// Symptom types
interface SymptomSession {
  id: string;
  userId: string;
  initialSymptom: string;
  sessionStatus: 'ACTIVE' | 'CLOSED' | 'ESCALATED';
  detectedSeverity: 'LOW' | 'MODERATE' | 'HIGH' | 'EMERGENCY';
  possibleConditions: string[];
  requiresImmediateAttention: boolean;
  startedAt: string;
  closedAt?: string;
}

interface SymptomMessage {
  id: string;
  sessionId: string;
  messageType: 'USER' | 'ASSISTANT';
  content: string;
  createdAt: string;
}
```

---

## AI ORCHESTRATION LAYER

### Core Principle

**DO NOT scatter Gemini logic across the codebase.**

All AI functionality goes through centralized service layer:

```
/services/ai/
├── reportAnalyzer.ts     (handles report analysis)
├── symptomEvaluator.ts   (handles symptom chat)
├── promptBuilder.ts      (builds context-aware prompts)
└── safetyValidator.ts    (hybrid AI + rule-based checks)
```

### 1. Report Analyzer Service

```typescript
// services/ai/reportAnalyzer.ts

interface AnalyzeReportInput {
  reportId: string;
  userId: string;
  fileBuffer: Buffer;
  mimeType: string;
  userProfile: Profile;
  userMedications: Medication[];
  userAllergies: Allergy[];
  userConditions: ChronicCondition[];
}

interface AnalysisOutput {
  summary: string;
  abnormalFindings: string[];
  normalFindings: string[];
  overallSeverity: 'LOW' | 'MODERATE' | 'HIGH' | 'EMERGENCY';
  recommendation: string;
  requiresDoctorVisit: boolean;
  tokensUsed: number;
}

async function analyzeReport(input: AnalyzeReportInput): Promise<AnalysisOutput> {
  // 1. Build context-aware prompt
  const prompt = buildReportAnalysisPrompt(input);
  
  // 2. Call Gemini Vision API
  const response = await callGeminiVision(prompt, input.fileBuffer);
  
  // 3. Parse JSON response
  const analysis = parseAnalysisJson(response);
  
  // 4. Run safety validation (hybrid rules + AI)
  const validated = await validateAnalysisSafety(analysis, input.userProfile);
  
  // 5. Log for monitoring
  logAiRequest('REPORT_ANALYSIS', response.tokensUsed);
  
  return validated;
}
```

**Key features:**
- Takes user profile + history as input
- Builds context-aware prompt with medical history
- Parses structured JSON output
- Validates against safety rules
- Logs for monitoring/debugging

### 2. Symptom Evaluator Service

```typescript
// services/ai/symptomEvaluator.ts

interface SymptomCheckInput {
  symptoms: string;
  sessionId: string;
  userId: string;
  userProfile: Profile;
  conversationHistory: SymptomMessage[];
  userMedications: Medication[];
  userAllergies: Allergy[];
  userConditions: ChronicCondition[];
}

interface SymptomCheckOutput {
  message: string;
  detectedSeverity: Severity;
  possibleConditions: string[];
  recommendedActions: string[];
  followUpQuestions?: string[];
  requiresImmediate: boolean;
}

async function checkSymptoms(input: SymptomCheckInput): Promise<SymptomCheckOutput> {
  // 1. Check high-risk keywords (rule-based first)
  const riskLevel = checkHighRiskKeywords(input.symptoms);
  
  if (riskLevel === 'EMERGENCY') {
    return createEmergencyResponse(input.symptoms);
  }
  
  // 2. Build conversation-aware prompt
  const prompt = buildSymptomPrompt(input);
  
  // 3. Call Gemini API
  const response = await callGemini(prompt);
  
  // 4. Parse response
  const parsed = parseSymptomResponse(response);
  
  // 5. Validate against safety rules
  const validated = await validateSymptomSafety(parsed);
  
  // 6. Create severity alert if needed
  if (validated.detectedSeverity === 'HIGH' || validated.detectedSeverity === 'EMERGENCY') {
    await createSeverityAlert(input.userId, input.sessionId, validated);
  }
  
  return validated;
}
```

**Key features:**
- Checks rule-based high-risk keywords first (not AI-only)
- Maintains conversation history for context
- Uses user medical history
- Hybrid severity detection (rules + AI)
- Automatic alert creation for HIGH/EMERGENCY

### 3. Prompt Builder

```typescript
// services/ai/promptBuilder.ts

function buildReportAnalysisPrompt(input: AnalyzeReportInput): string {
  const profile = buildProfileContext(input.userProfile);
  const medications = buildMedicationContext(input.userMedications);
  const allergies = buildAllergyContext(input.userAllergies);
  const conditions = buildConditionContext(input.userConditions);
  
  return `
You are a medical support AI assistant. Your role is to help users understand their medical reports, NOT to diagnose diseases.

CRITICAL SAFETY RULES:
1. Never claim to diagnose. Use phrases like "may indicate", "could suggest", "is consistent with"
2. Never provide certainty. Avoid "definitely has", "will develop", etc.
3. Always recommend professional consultation
4. Escalate emergencies immediately
5. Explain values in simple language

USER MEDICAL CONTEXT:
${profile}
${medications}
${allergies}
${conditions}

REPORT ANALYSIS:
Analyze the uploaded medical report. Provide your analysis ONLY in this JSON format:
{
  "summary": "Brief 2-3 sentence summary of the report",
  "abnormal_findings": ["Finding 1", "Finding 2"],
  "normal_findings": ["Finding 1", "Finding 2"],
  "recommendation": "What the user should do next",
  "severity": "LOW|MODERATE|HIGH"
}

Important: Always consider the user's medical history when assessing severity.
`;
}

function buildSymptomPrompt(input: SymptomCheckInput): string {
  const profile = buildProfileContext(input.userProfile);
  const history = buildConversationHistory(input.conversationHistory);
  const medications = buildMedicationContext(input.userMedications);
  
  return `
You are a health support chatbot. You help users understand symptoms and get safe guidance.

CRITICAL RULES:
1. You are NOT a doctor. Do not diagnose.
2. Ask clarifying questions (duration, severity, triggers)
3. Suggest safe home management
4. Recommend doctor visits when appropriate
5. Use cautious language: "may indicate", "could suggest"

USER MEDICAL CONTEXT:
${profile}
${medications}

CONVERSATION HISTORY:
${history}

USER CURRENT SYMPTOMS:
${input.symptoms}

Respond conversationally. Ask follow-up questions to better understand the symptoms.
Consider the user's medical history (medications, allergies, conditions) when responding.
`;
}
```

### 4. Safety Validator (Hybrid Approach)

```typescript
// services/ai/safetyValidator.ts

const HIGH_RISK_KEYWORDS = [
  'chest pain', 'heart attack', 'stroke', 'seizure',
  'difficulty breathing', 'unconscious', 'severe bleeding',
  'suicidal', 'self-harm', 'overdose', 'poisoning'
];

const MODERATE_RISK_KEYWORDS = [
  'severe headache', 'high fever', 'severe vomiting',
  'broken bone', 'severe allergic reaction'
];

function checkHighRiskKeywords(text: string): Severity {
  const lower = text.toLowerCase();
  
  for (const keyword of HIGH_RISK_KEYWORDS) {
    if (lower.includes(keyword)) {
      return 'EMERGENCY';
    }
  }
  
  for (const keyword of MODERATE_RISK_KEYWORDS) {
    if (lower.includes(keyword)) {
      return 'HIGH';
    }
  }
  
  return 'UNKNOWN'; // Will be determined by AI
}

async function validateSymptomSafety(
  aiResponse: ParsedSymptomResponse,
  userProfile: Profile
): Promise<SymptomCheckOutput> {
  // 1. Check rule-based severity first
  const ruleSeverity = checkHighRiskKeywords(aiResponse.message);
  
  // 2. If rule-based is EMERGENCY, override AI assessment
  if (ruleSeverity === 'EMERGENCY') {
    return {
      ...aiResponse,
      detectedSeverity: 'EMERGENCY',
      requiresImmediate: true,
      message: `
⚠️ URGENT: Based on your symptoms, you need immediate medical attention.

${aiResponse.message}

PLEASE CALL 911 or go to the nearest emergency room immediately.
      `.trim()
    };
  }
  
  // 3. If AI says HIGH and user has risk factors, keep HIGH
  if (aiResponse.detectedSeverity === 'HIGH' && hasRiskFactors(userProfile)) {
    return {
      ...aiResponse,
      detectedSeverity: 'HIGH',
      requiresImmediate: true,
      message: `
⚠️ HIGH SEVERITY: Given your medical history, this requires urgent attention.

${aiResponse.message}

Please contact your doctor immediately or go to urgent care.
      `.trim()
    };
  }
  
  // 4. Otherwise use AI assessment
  return aiResponse;
}

function hasRiskFactors(profile: Profile): boolean {
  // Check for age, conditions, medications that increase risk
  return profile.age > 70 ||
    profile.chronicConditions?.some(c => 
      ['diabetes', 'heart disease', 'high blood pressure'].includes(c.conditionName)
    );
}
```

### Call Flow

```
API Request → Middleware (auth) → Service Layer → AI Orchestration
                                      ↓
                            Profile + History Assembly
                                      ↓
                            Prompt Builder (context-aware)
                                      ↓
                            Gemini API Call
                                      ↓
                            Response Parser (JSON extraction)
                                      ↓
                            Safety Validator (hybrid rules + AI)
                                      ↓
                            Database Update
                                      ↓
                            Response to Client
```

---

## FILE UPLOAD & PROCESSING PIPELINE

### Report Upload Flow

```
Frontend:
  1. User selects file (PDF/JPG/PNG)
  2. Validate: size < 10MB, MIME type correct
  3. Show upload progress
  4. Send to /api/reports/upload

Backend:
  1. Authenticate user
  2. Validate MIME type (magic bytes)
  3. Validate file size
  4. Store in Supabase Storage: /reports/{userId}/{reportId}.pdf
  5. Create medical_reports record (extraction_status: PENDING)
  6. Queue extraction job (async, in background)
  7. Return report_id to frontend

Background Job (Optional):
  1. Fetch file from storage
  2. If PDF: extract text (OCR) or raw text
  3. If image: run OCR (Tesseract)
  4. Update medical_reports.extracted_text
  5. Queue analysis job

Analysis Job:
  1. Get full medical_reports record
  2. Fetch user profile + history
  3. Call analyzeReport() service
  4. Create report_analyses record
  5. Create timeline_event
  6. If severity HIGH/EMERGENCY: create severity_alert
  7. Update medical_reports.analysis_status: COMPLETED

Frontend:
  1. Poll /api/reports/{id} for status
  2. When analysis_status: COMPLETED, show results
  3. Display analysis with severity badge
```

### Implementation Notes

#### MIME Type Validation

```typescript
// Magic bytes validation (not just MIME type)
const MAGIC_BYTES = {
  pdf: Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF
  jpeg: Buffer.from([0xFF, 0xD8, 0xFF]),
  png: Buffer.from([0x89, 0x50, 0x4E, 0x47]) // .PNG
};

function validateFileSignature(buffer: Buffer, expectedType: string): boolean {
  const signature = MAGIC_BYTES[expectedType];
  return buffer.subarray(0, signature.length).equals(signature);
}
```

#### Storage Structure

```
Supabase Storage: medical-reports/
├── {userId}/
│   ├── {reportId1}.pdf
│   ├── {reportId2}.jpg
│   └── {reportId3}.png
```

#### Async Processing

For now (MVP), use:
- **Option A:** Synchronous processing (blocking API call)
  - Simple to implement
  - User waits for analysis
  - Risk of timeout on large files

- **Option B:** Async with polling
  - Frontend polls `/api/reports/{id}` every 2 seconds
  - Better UX (shows loading state)
  - Requires tracking job status

- **Option C:** Webhooks (future)
  - Gemini sends completion webhook
  - More robust for production
  - Requires additional infrastructure

**Recommendation for MVP:** Use Option B (async with polling)

---

## FRONTEND COMPONENT ARCHITECTURE

### Folder Structure

```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx
│   ├── signup/
│   │   └── page.tsx
│   └── layout.tsx
├── (protected)/
│   ├── dashboard/
│   │   └── page.tsx
│   ├── profile/
│   │   └── page.tsx
│   ├── reports/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── symptoms/
│   │   └── page.tsx
│   ├── timeline/
│   │   └── page.tsx
│   ├── settings/
│   │   └── page.tsx
│   └── layout.tsx
├── api/
│   ├── auth/
│   ├── profile/
│   ├── reports/
│   ├── ai/
│   └── ...
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── SignupForm.tsx
│   ├── dashboard/
│   │   ├── RecentUploads.tsx
│   │   ├── SeverityAlerts.tsx
│   │   └── HealthSummary.tsx
│   ├── reports/
│   │   ├── UploadZone.tsx
│   │   ├── ReportCard.tsx
│   │   └── AnalysisDisplay.tsx
│   ├── symptom-checker/
│   │   ├── ChatInterface.tsx
│   │   ├── SeverityBadge.tsx
│   │   └── EmergencyWarning.tsx
│   ├── timeline/
│   │   ├── TimelineView.tsx
│   │   └── EventCard.tsx
│   ├── common/
│   │   ├── Header.tsx
│   │   ├── Navigation.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ErrorBoundary.tsx
│   └── ui/
│       └── (shadcn/ui components)
├── lib/
│   ├── supabase.ts
│   ├── api-client.ts
│   ├── validators.ts
│   └── constants.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useProfile.ts
│   ├── useReports.ts
│   └── useSymptomCheck.ts
├── types/
│   ├── index.ts
│   ├── profile.ts
│   ├── reports.ts
│   └── symptoms.ts
├── utils/
│   ├── formatting.ts
│   ├── validation.ts
│   └── date.ts
└── middleware.ts
```

### Component Hierarchy Example

```
Dashboard (layout)
├── Header
│   └── Navigation
├── Main Content
│   ├── ProfileSummary
│   │   ├── NameDisplay
│   │   └── HealthStatus
│   ├── RecentActivity
│   │   ├── ReportCard[]
│   │   └── SymptomSession[]
│   ├── SeverityAlerts
│   │   └── AlertCard[]
│   └── QuickActions
│       ├── UploadButton
│       ├── SymptomCheckerButton
│       └── ViewTimelineButton
└── Footer
```

### Key React Patterns

**Authentication Context:**
```typescript
// lib/auth-context.ts
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>(null);
export const useAuth = () => useContext(AuthContext);
```

**Profile Context:**
```typescript
// lib/profile-context.ts
interface ProfileContextType {
  profile: Profile | null;
  medications: Medication[];
  allergies: Allergy[];
  conditions: ChronicCondition[];
  isLoading: boolean;
  refetch: () => Promise<void>;
}

export const ProfileContext = createContext<ProfileContextType>(null);
export const useProfile = () => useContext(ProfileContext);
```

**Hooks:**
```typescript
// hooks/useReports.ts
function useReports(userId: string) {
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/reports?userId=${userId}`);
      const data = await res.json();
      setReports(data.reports);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);
  
  useEffect(() => {
    fetchReports();
  }, [fetchReports]);
  
  return { reports, isLoading, refetch: fetchReports };
}
```

---

## DATA FLOW DIAGRAMS

### 1. Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ User opens app → Middleware checks JWT in localStorage      │
└─────────────────────────────────────────────────────────────┘
                           │
                    ┌──────┴──────┐
                    ▼             ▼
            Valid Token?      Invalid/Missing?
                    │             │
                    ▼             ▼
              Load Dashboard   Redirect to Login
                    │             │
                    │      ┌──────┴──────────┐
                    │      ▼                 ▼
                    │   Email/PW Form   OAuth Form
                    │      │                 │
                    │      ▼                 ▼
                    │   Supabase Auth   Google OAuth
                    │      │                 │
                    │      └────────┬────────┘
                    │             ▼
                    │    JWT Token Created
                    │             │
                    │      Store in localStorage
                    │             │
                    │      Redirect to Dashboard
                    │             │
                    └─────────────┴────────────────────┐
                                                       ▼
                                              Set Auth Context
```

### 2. Report Analysis Flow

```
┌────────────────────────────────────────────┐
│ User uploads report (PDF/JPG/PNG)          │
└────────────────────────────────────────────┘
             │
             ▼ (Frontend validation)
    File size < 10MB? MIME type OK?
             │
             ▼ Yes
    POST /api/reports/upload
             │
             ▼ (Backend validation)
    Verify MIME (magic bytes)
    Store in Supabase Storage
    Create medical_reports record
    Queue extraction job
             │
             ▼
    Return report_id to frontend
             │
             ▼ (Frontend polling)
    Poll /api/reports/{id} every 2s
             │
    ┌────────┴────────┐
    ▼                 ▼
extraction_status   extraction_status
IN_PROGRESS         COMPLETED
    │                 │
    │                 ▼
    │          extracted_text ready
    │          Queue analysis job
    │                 │
    │                 ▼
    │          POST /api/ai/analyze-report
    │                 │
    │                 ▼
    │          Get user profile/history
    │          Build context-aware prompt
    │          Call Gemini Vision
    │          Parse JSON response
    │          Run safety validation
    │          Check severity
    │                 │
    │          ┌──────┴───────┐
    │          ▼              ▼
    │      severity:      severity:
    │      LOW/MODERATE   HIGH/EMERGENCY
    │          │              │
    │          │              ▼
    │          │         Create severity_alert
    │          │              │
    │          └──────┬───────┘
    │                 ▼
    │          Save report_analyses
    │          Create timeline_event
    │          Update analysis_status: COMPLETED
    │                 │
    │                 ▼
    └────────────────┤
                     ▼
            Analysis displayed to user
            with severity badge
```

### 3. Symptom Checker Flow

```
┌──────────────────────────────────────┐
│ User enters symptoms                  │
└──────────────────────────────────────┘
             │
             ▼
    Check high-risk keywords
             │
    ┌────────┴────────┐
    ▼                 ▼
"EMERGENCY"      Not EMERGENCY
keywords         keywords
    │                 │
    ▼                 ▼
Create           POST /api/ai/symptom-check
emergency
response         Get user profile/history
    │            Build conversation-aware prompt
    │            Call Gemini
    │            Parse response
    │            Validate against safety rules
    │                 │
    │            ┌────┴─────┐
    │            ▼          ▼
    │        LOW/MODERATE  HIGH/EMERGENCY
    │            │          │
    │            │          ▼
    │            │      Create severity_alert
    │            │      Set requiresImmediate: true
    │            │          │
    │            └─────┬────┘
    │                  ▼
    ▼         Save symptom_messages
            Save to symptom_session
            Display to user
                  │
                  ▼
    User provides follow-up info?
                  │
    ┌─────────────┴─────────────┐
    │ Yes                       │ No
    ▼                           ▼
POST /api/ai/symptom-check/message
        │
        ▼
Continue conversation
```

### 4. Data Access Control (RLS)

```
┌───────────────────────────────────┐
│ User sends API request             │
│ Headers: Authorization: Bearer ... │
└───────────────────────────────────┘
             │
             ▼
    Middleware extracts JWT
    Verifies signature
    Extracts user_id
             │
             ▼
    Passes user_id to API route
             │
             ▼
    API route queries database:
    SELECT * FROM reports
    WHERE user_id = $1
             │
             ▼
    Database RLS policies enforce:
    - Check auth.uid() = user_id
    - Only return rows matching policy
             │
             ▼
    User can only see their own data
    Even if they try SQL injection,
    RLS prevents access to other users' data
```

---

## SETUP INSTRUCTIONS

### Phase 1: Prerequisites

#### 1.1 Create Supabase Project

1. Go to https://supabase.com
2. Create new project
3. Save credentials:
   - `SUPABASE_URL` (project URL)
   - `SUPABASE_ANON_KEY` (public/anon key)
   - `SUPABASE_SERVICE_KEY` (service role key - NEVER expose)
4. Enable Row-Level Security on all tables
5. Set up email authentication (Supabase Auth)

#### 1.2 Create Google Gemini API Key

1. Go to https://ai.google.dev
2. Create new API key
3. Enable Gemini API
4. Save as `GEMINI_API_KEY` (NEVER expose)

#### 1.3 Create Vercel Project

1. Push code to GitHub (public or private repo)
2. Go to https://vercel.com
3. Import project
4. Add environment variables (Vercel Secrets):
   ```
   SUPABASE_URL=...
   SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_KEY=...
   GEMINI_API_KEY=...
   ```
5. Deploy (automatic on git push)

### Phase 2: Database Setup

#### 2.1 Create Tables

Connect to Supabase and run SQL schema from [Database Schema Design](#database-schema-design) section.

**Steps:**
1. Supabase Dashboard → SQL Editor
2. New Query
3. Paste SQL schema
4. Run

#### 2.2 Enable RLS

All RLS policies are included in schema.

#### 2.3 Create Storage Bucket

```
Supabase Dashboard → Storage
- Create new bucket: "medical-reports"
- Make private (not public)
- Set file size limit: 10MB
```

### Phase 3: Application Setup

#### 3.1 Initialize Next.js Project

```bash
npx create-next-app@latest medimate \
  --typescript \
  --tailwind \
  --eslint \
  --src-dir \
  --app-dir \
  --no-git

cd medimate
```

#### 3.2 Install Dependencies

```bash
npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  zustand \
  @tanstack/react-query \
  zod \
  react-hook-form \
  @hookform/resolvers \
  axios \
  date-fns \
  lucide-react \
  next-auth \
  clsx \
  class-variance-authority \
  tailwind-merge

# Development
npm install --save-dev \
  @types/node \
  @types/react \
  typescript \
  eslint-config-next
```

#### 3.3 Create Environment Files

**.env.local** (development)
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

SUPABASE_SERVICE_KEY=your_service_key
GEMINI_API_KEY=your_gemini_key

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**.env.production** (Vercel - set in Secrets)
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...
GEMINI_API_KEY=...
NEXT_PUBLIC_APP_URL=https://medimate.app
```

#### 3.4 Initialize Supabase Client

**lib/supabase.ts**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client (with service key)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_KEY
);
```

---

## DEPLOYMENT STRATEGY

### Pre-Deployment Checklist

- [ ] All environment variables set in Vercel
- [ ] Database schema deployed
- [ ] RLS policies tested
- [ ] Supabase Storage bucket created
- [ ] Gemini API quota verified
- [ ] Rate limiting configured
- [ ] Error tracking (Sentry) optional
- [ ] Monitoring/logging setup (LogRocket) optional

### Vercel Deployment

```bash
# Push to GitHub
git add .
git commit -m "Initial commit"
git push origin main

# Vercel automatically deploys on push
# Monitor deployment: https://vercel.com/dashboard
```

### Post-Deployment

1. **Test authentication**
   - Signup new user
   - Verify email (Supabase Auth)
   - Login
   - Access dashboard

2. **Test file upload**
   - Upload sample report
   - Check Supabase Storage
   - Verify metadata in database

3. **Test AI integration**
   - Trigger report analysis
   - Check Gemini API logs
   - Verify response parsing

4. **Monitor errors**
   - Check Vercel Function logs
   - Monitor Supabase database logs
   - Review Gemini API usage

---

## TESTING STRATEGY

### Unit Tests

```typescript
// __tests__/services/ai/promptBuilder.test.ts

import { buildReportAnalysisPrompt } from '@/services/ai/promptBuilder';

describe('buildReportAnalysisPrompt', () => {
  it('includes user medications in prompt', () => {
    const input = {
      userProfile: { fullName: 'John', age: 45 },
      userMedications: [{ medicationName: 'Aspirin' }]
    };
    
    const prompt = buildReportAnalysisPrompt(input);
    expect(prompt).toContain('Aspirin');
  });
  
  it('includes safety instructions', () => {
    const prompt = buildReportAnalysisPrompt(input);
    expect(prompt).toContain('Never claim to diagnose');
  });
});
```

### API Tests

```typescript
// __tests__/api/reports/upload.test.ts

import { POST } from '@/app/api/reports/upload/route';

describe('POST /api/reports/upload', () => {
  it('accepts valid PDF upload', async () => {
    const formData = new FormData();
    const file = new File(['PDF'], 'report.pdf', { type: 'application/pdf' });
    formData.append('file', file);
    
    const response = await POST(new Request('http://localhost/api/reports/upload', {
      method: 'POST',
      body: formData
    }));
    
    expect(response.status).toBe(200);
  });
  
  it('rejects invalid MIME type', async () => {
    const formData = new FormData();
    const file = new File(['text'], 'file.txt', { type: 'text/plain' });
    formData.append('file', file);
    
    const response = await POST(new Request('...', { method: 'POST', body: formData }));
    expect(response.status).toBe(400);
  });
});
```

### Integration Tests

```typescript
// __tests__/integration/symptom-check.test.ts

describe('Symptom Check Flow', () => {
  it('escalates emergency symptoms', async () => {
    const response = await fetch('/api/ai/symptom-check', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer token' },
      body: JSON.stringify({ symptoms: 'chest pain' })
    });
    
    const data = await response.json();
    expect(data.detectedSeverity).toBe('EMERGENCY');
    expect(data.requiresImmediate).toBe(true);
  });
});
```

### Manual Testing Checklist

```
Authentication:
  - [ ] Signup with new email
  - [ ] Login with correct password
  - [ ] Logout clears session
  - [ ] Refresh page → still logged in
  - [ ] Invalid password → error
  
Profile:
  - [ ] Create/update profile
  - [ ] Add medications
  - [ ] Add allergies
  - [ ] Add chronic conditions
  - [ ] All data persists
  
Reports:
  - [ ] Upload PDF report
  - [ ] Upload JPG report
  - [ ] File size validation (>10MB rejected)
  - [ ] MIME type validation (TXT rejected)
  - [ ] Analysis completes
  - [ ] Results display correctly
  
Symptoms:
  - [ ] Start new symptom session
  - [ ] Ask follow-up questions
  - [ ] Emergency symptoms escalate
  - [ ] Chat history persists
  
Security:
  - [ ] Can't access other users' data
  - [ ] API returns 403 Forbidden for unauthorized access
  - [ ] API keys not exposed in frontend
  - [ ] HTTPS enforced
```

---

## RISK ANALYSIS & MITIGATION

### High-Risk Issues

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **AI Hallucination** | Wrong medical info given to user | Rule-based safety layer, test edge cases, include disclaimers |
| **Data Breach** | Medical data exposed | RLS policies, encryption, audit logging |
| **Missed Emergency** | User doesn't get urgent care | Keyword-based rules + AI, multiple severity checks |
| **False Emergency** | User unnecessarily goes to ER | Test on real medical data, calibrate rules |
| **AI Rate Limit Hit** | Feature stops working | Queue system, fallback responses, rate limiting |
| **Slow Report Analysis** | Poor UX, timeout | Async processing, polling, timeout handling |
| **File Upload Abuse** | Storage quota exceeded | Rate limiting, file size limits, quota monitoring |

### Medical Safety Risks

**Risk: AI claims to diagnose**
- Mitigation: Strict prompt engineering, test prompts for diagnosis language
- Test: Ensure output never says "you have X", always says "may indicate X"

**Risk: User relies on AI instead of seeing doctor**
- Mitigation: Prominent disclaimers, explicit recommendations to see doctor
- Test: Check UI shows medical disclaimer prominently

**Risk: Emergency symptoms missed**
- Mitigation: Keyword-based rules independent of AI, human review of alerts
- Test: Test with real emergency symptoms (chest pain, difficulty breathing)

**Risk: Allergy overlooked in analysis**
- Mitigation: Include allergies in prompt, validate AI response considers them
- Test: Upload report for patient with known allergy, verify AI mentions it

### Data Privacy Risks

**Risk: User data leaked in logs**
- Mitigation: Scrub PII from logs, never log medical data
- Test: Review logs for any patient information

**Risk: RLS policies bypassed**
- Mitigation: Test with real Supabase, try SQL injection, verify RLS enforcement
- Test: Manually try to query other users' data (should fail at DB level)

**Risk: API key exposed**
- Mitigation: Environment variables only, never in code/git
- Test: Audit repository for any hardcoded keys

### Scalability Risks

**Risk: Database gets slow**
- Mitigation: Add indexes, optimize queries, use materialized views
- Test: Load test with 10,000 users

**Risk: Gemini API quota exceeded**
- Mitigation: Rate limiting per user, quota monitoring
- Test: Simulate high load, verify rate limiting works

**Risk: Storage quota exceeded**
- Mitigation: File size limits, cleanup old uploads, quota alerts
- Test: Monitor storage growth over time

---

## NEXT STEPS

### Immediate (Week 1)
1. Set up Supabase project and database schema
2. Set up Gemini API access
3. Create Vercel project structure
4. Begin Phase 2: Core infrastructure

### Short-term (Weeks 2-4)
1. Implement authentication system
2. Build profile management
3. Create report upload infrastructure
4. Develop AI orchestration layer

### Medium-term (Weeks 5-8)
1. Implement symptom checker
2. Build health timeline
3. Create dashboard
4. Comprehensive testing

### Long-term (Weeks 8+)
1. Security audit
2. Performance optimization
3. User testing
4. Production deployment

---

## CONCLUSION

This architecture provides:

✅ **Safety First** — Hybrid AI + rule-based checks, RLS enforcement
✅ **Scalability** — Normalized database, async processing, edge deployment
✅ **Maintainability** — Modular services, clear separation of concerns
✅ **Security** — Encryption, authentication, authorization, audit logs
✅ **Medical Integrity** — Context-aware AI, safety disclaimers, professional escalation

The system is designed for production use while prioritizing user safety and data privacy.

---

**Document Version:** 1.0  
**Last Updated:** May 2026  
**Status:** Design Phase (Ready for Implementation)
