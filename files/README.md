# Medimate Architecture Documentation — Complete Package

**Status:** Design Phase Complete ✅  
**Last Updated:** May 2026  
**Ready For:** Phase 2 Implementation (Code Generation)

---

## WHAT YOU HAVE

You now have a **complete production-grade system architecture** for Medimate—an AI-powered medical companion web application.

This package includes **5 comprehensive documents**:

### 1. **medimate-architecture.md** (Main Document)
**The complete system design covering:**
- System overview & core principles
- Full technology stack explanation
- High-level architecture diagram
- Normalized PostgreSQL database schema (with SQL)
- Security architecture (authentication, authorization, RLS)
- REST API design (19+ endpoints defined)
- AI orchestration layer (Gemini integration)
- File upload & processing pipeline
- Frontend component architecture
- Data flow diagrams (5 major flows)
- Setup instructions (Supabase, Gemini, Vercel)
- Deployment strategy
- Testing strategy
- Risk analysis & mitigation

**→ READ THIS FIRST** when starting Phase 2 implementation

### 2. **FOLDER_STRUCTURE.md** (Organization Guide)
**Complete project folder layout including:**
- Full directory tree (~150 files/folders)
- Naming conventions (PascalCase, camelCase, UPPER_SNAKE_CASE)
- File organization by feature
- Component hierarchy examples
- Import path aliases (@/*)
- Database file organization
- API routes organization
- Testing folder structure
- Configuration file placement

**→ USE THIS** when creating project structure

### 3. **SAFETY_ARCHITECTURE.md** (Medical Safety Deep-Dive)
**Comprehensive medical safety system covering:**
- 4 severity levels (LOW, MODERATE, HIGH, EMERGENCY)
- Rule-based severity detection (keyword triggers)
- Hybrid AI + rule-based validation logic
- High-risk keywords (24+ emergency keywords)
- Risk combinations (symptom patterns)
- Patient risk factors (age, conditions, medications)
- Safety alert system
- Severity alert creation & display
- Medical disclaimers
- Testing medical safety
- Edge cases & handling
- Future enhancements (human review, EHR integration)

**→ READ THIS** before implementing any AI features

### 4. **QUICK_START.md** (Implementation Guide)
**Step-by-step setup guide covering:**
- Prerequisites checklist (accounts, tools)
- Phase 1: Infrastructure setup (Supabase, Gemini, GitHub)
- Phase 2: Database setup (schema deployment, RLS)
- Phase 3: Next.js project initialization
- Phase 4: Git setup & commits
- Phase 5: Folder structure creation
- Phase 6: First commit & verification
- Troubleshooting common issues
- Verification checklist (before Phase 2)
- Quick reference commands

**→ FOLLOW THIS** to set up development environment

### 5. **REFERENCE_CARD.md** (One-Page Cheat Sheet)
**Quick reference including:**
- System architecture at a glance
- Core entities & relationships (database)
- Severity levels summary
- Safety rules (hybrid AI + rule-based)
- All API endpoints (MVP)
- Database schema (core tables)
- Folder structure (condensed)
- Tech stack summary
- Implementation phases
- Authentication flow
- Report analysis flow
- Symptom check flow
- Security measures
- Testing strategy
- Monitoring & metrics

**→ USE THIS** as a quick reference during development

---

## KEY ARCHITECTURAL DECISIONS

### 1. **Hybrid Safety Layer** ⚠️
- Rule-based checks run **first** (deterministic)
- AI provides context-aware assessment
- Validation layer ensures alignment
- Rules **override** AI on critical items
- Result: Safer than AI-only approach

### 2. **Modular Service Layer**
- All AI logic centralized in `/services/ai/`
- All safety validation in `/services/safety/`
- All database operations in `/services/database/`
- Prevents logic scattered across codebase
- Easier to test, maintain, and update

### 3. **Row-Level Security**
- Privacy enforced at **database level**
- Not application level
- Impossible to accidentally expose other users' data
- Supabase RLS policies: `WHERE auth.uid() = user_id`

### 4. **Medical Context Always**
- User profile included in every AI evaluation
- Medical history (medications, allergies, conditions) used
- Age, risk factors considered for severity
- Result: Personalized, safer recommendations

### 5. **Structured JSON Output**
- Gemini requested to return JSON only
- Parsed with strict validation (Zod)
- Prevents unstructured/unsafe responses
- Easy to validate against rules

---

## DATABASE DESIGN HIGHLIGHTS

### 12 Core Tables
```
profiles (user personal info)
├── medications (what they take)
├── allergies (severe reactions)
├── chronic_conditions (ongoing issues)
│
medical_reports (uploaded files)
├── report_analyses (AI analysis results)
│
symptom_sessions (user conversations)
├── symptom_messages (chat history)
│
severity_alerts (HIGH/EMERGENCY warnings)
timeline_events (health timeline)
ai_logs (Gemini API tracking)
```

### Security Features
- **RLS Policies** on every table
- **Foreign Keys** with cascading deletes
- **Indexes** for fast queries
- **Constraints** for data integrity
- **Audit Trail** (created_at, updated_at)

---

## API DESIGN

### 19+ REST Endpoints
```
Authentication:  /api/auth/* (signup, login, logout, refresh)
Profile:         /api/profile/* (personal info, meds, allergies, conditions)
Reports:         /api/reports/* (upload, list, get, delete)
AI Services:     /api/ai/* (analyze-report, symptom-check)
Timeline:        /api/timeline/* (history, events)
Health:          /api/health/* (vitals tracking)
Storage:         /api/storage/* (presigned URLs)
```

### Consistent Error Handling
```json
{
  "error": "string",
  "code": "ERROR_CODE",
  "status": 400,
  "timestamp": "ISO-8601",
  "path": "/api/route"
}
```

---

## SECURITY MEASURES

### Frontend
- HTTPS only (Vercel enforces)
- JWT in Authorization header
- XSS protection (React auto-escapes)
- CSRF tokens available

### Backend
- Middleware JWT verification
- Input validation (Zod schemas)
- No sensitive data in logs
- Rate limiting on endpoints

### Database
- Row-Level Security policies
- Encryption at rest
- Automated backups
- Audit logging

### Storage
- Private bucket (not public)
- Temporary access tokens
- File signature validation
- MIME type validation

---

## IMPLEMENTATION TIMELINE

| Phase | Focus | Duration | Status |
|-------|-------|----------|--------|
| 1 | Setup & DB | 1-2 days | ✅ Complete (Design) |
| 2 | Core Backend | 3-4 days | ⏳ Next |
| 3 | Features | 4-6 days | ⏳ Pending |
| 4 | Polish | 2-3 days | ⏳ Pending |
| **Total** | **Full MVP** | **10-15 days** | **On Track** |

---

## CRITICAL SAFETY PRINCIPLES

### Rule #1: Emergency Keywords Are Absolute
If user says "chest pain", "can't breathe", "seizure", etc. → **IMMEDIATE EMERGENCY RESPONSE**
- Do NOT call Gemini first
- Do NOT ask questions
- Do NOT offer alternatives
- Show "CALL 911" warning that cannot be dismissed

### Rule #2: Never Trust AI Alone
All Gemini responses must be validated:
1. Check against rule-based keywords
2. Check user's medical risk factors
3. Check symptom combinations
4. Escalate severity if any rule disagrees

### Rule #3: Escalate on Doubt
If uncertain about severity:
- Go to **higher** severity level (not lower)
- Better one false alarm than one missed emergency

### Rule #4: Always Include Context
Never evaluate symptoms/reports in isolation:
- Include user age, weight, height
- Include medications (drug interactions)
- Include allergies (contraindications)
- Include chronic conditions (risk factors)

### Rule #5: Clear Medical Disclaimer
Every health feature must include:
```
⚠️ This is NOT medical advice.
Always consult with a licensed physician.
In emergencies, call 911.
```

---

## WHAT MEDIMATE IS NOT

❌ A replacement for doctors  
❌ A diagnostic tool  
❌ A prescription service  
❌ A telemedicine platform  
❌ Certainty-based medical advisor  

---

## WHAT MEDIMATE DOES

✅ Helps users understand medical reports  
✅ Tracks symptoms over time  
✅ Provides safe health guidance  
✅ Stores medical records securely  
✅ Maintains health timeline  

---

## NEXT STEPS

### Immediate (Follow QUICK_START.md)

**Phase 1 Setup (1-2 days):**
1. Create Supabase project → Save credentials
2. Create Gemini API key → Save to environment
3. Create GitHub repository
4. Deploy database schema
5. Create Next.js project → Install dependencies
6. Create folder structure → Initial commit
7. Verify everything works

**Completion Checklist:**
- [ ] Supabase project created + credentials saved
- [ ] Gemini API key created + saved
- [ ] Next.js project initialized
- [ ] Database schema deployed
- [ ] All dependencies installed
- [ ] Environment variables configured
- [ ] Project pushed to GitHub
- [ ] `npm run dev` works without errors

### When Phase 1 Complete

Reply with:
- "Phase 1 setup complete ✅"
- Screenshot of folder structure
- Confirmation that `npm run dev` runs

Then **Phase 2 code generation will begin:**
- Authentication system implementation
- Database service layer
- API route structure
- Core UI components
- Auth context & hooks

---

## DOCUMENT REFERENCES

### For Setup & Credentials
→ **QUICK_START.md**

### For Database Design
→ **medimate-architecture.md** (Database Schema section)

### For Safety Rules
→ **SAFETY_ARCHITECTURE.md**

### For Code Organization
→ **FOLDER_STRUCTURE.md**

### For Quick Lookup
→ **REFERENCE_CARD.md**

---

## CRITICAL FILES NOT YET CREATED

These will be generated in **Phase 2** (Code Generation):

### Backend Services
- `src/services/ai/reportAnalyzer.ts`
- `src/services/ai/symptomEvaluator.ts`
- `src/services/ai/promptBuilder.ts`
- `src/services/safety/severityValidator.ts`
- `src/services/database/profile.ts`
- `src/services/database/reports.ts`

### API Routes
- `src/app/api/auth/*`
- `src/app/api/profile/*`
- `src/app/api/reports/*`
- `src/app/api/ai/*`

### Components
- `src/components/auth/LoginForm.tsx`
- `src/components/reports/UploadZone.tsx`
- `src/components/symptom-checker/ChatInterface.tsx`
- etc.

### TypeScript Types
- `src/types/index.ts`
- `src/lib/validators/*.ts`
- `src/contexts/*.tsx`

---

## IMPORTANT NOTES

### Database Schema is Final
The SQL schema in **meditate-architecture.md** is designed and ready to deploy.
No changes needed before Phase 2.

### API Routes Are Specified
All 19+ endpoints are designed with:
- Input types (Zod schemas)
- Output types (TypeScript interfaces)
- Error handling patterns
- Security requirements

You have the specifications—Phase 2 will implement them.

### Safety Rules Are Non-Negotiable
The hybrid AI + rule-based safety layer is fundamental.
Every Gemini call goes through safety validation.
Emergency keywords trigger immediate escalation.

This is not optional—it's core to the system.

### Medical Disclaimers Are Required
Every health feature must include disclaimers.
Users must acknowledge they understand the limitations.
This protects both users and the platform.

---

## SUCCESS CRITERIA FOR MVP

By end of Phase 4, Medimate should:

✅ Allow secure signup/login  
✅ Store medical records (PDF, JPG, PNG)  
✅ Analyze reports with AI (Gemini Vision)  
✅ Provide symptom checking with AI (Gemini Pro)  
✅ Detect emergencies (rule-based + AI)  
✅ Maintain health timeline  
✅ Track medications, allergies, conditions  
✅ Enforce user privacy (RLS policies)  
✅ Deploy on Vercel  
✅ Handle errors gracefully  

---

## SUPPORT & QUESTIONS

### Questions About Architecture?
→ See **medimate-architecture.md**

### Questions About Safety?
→ See **SAFETY_ARCHITECTURE.md**

### Questions About Code Organization?
→ See **FOLDER_STRUCTURE.md**

### Questions About Setup?
→ See **QUICK_START.md**

### Need Quick Lookup?
→ See **REFERENCE_CARD.md**

---

## FINAL CHECKLIST

Before starting Phase 2 implementation:

- [ ] Read medimate-architecture.md completely
- [ ] Understand the 4 severity levels
- [ ] Understand hybrid safety layer (rules + AI)
- [ ] Review database schema (12 tables)
- [ ] Review API endpoint list (19+ endpoints)
- [ ] Review folder structure
- [ ] Understand RLS policies
- [ ] Note critical security principles
- [ ] Know what Medimate is NOT

---

## YOU ARE HERE 📍

```
┌─────────────────────────────────┐
│ DESIGN PHASE (CURRENT)          │
│ ✅ Architecture complete        │
│ ✅ Database schema designed     │
│ ✅ Safety rules documented      │
│ ✅ API endpoints specified      │
│ ✅ Implementation guide ready   │
└─────────────────────────────────┘
              ↓
┌─────────────────────────────────┐
│ PHASE 2 (NEXT)                  │
│ Code generation begins          │
│ Authentication system           │
│ Database service layer          │
│ API routes scaffolding          │
│ Core components                 │
└─────────────────────────────────┘
```

---

## READY TO BEGIN? 🚀

**Follow these steps:**

1. **Read** QUICK_START.md completely
2. **Execute** Phase 1 setup (1-2 days)
3. **Verify** all prerequisites completed
4. **Reply** with confirmation + setup screenshots
5. **Begin** Phase 2 code generation

Everything is designed. You're ready to build.

---

**Document Package Created:** May 2026  
**Status:** Architecture Complete ✅  
**Next Action:** Start Phase 1 Setup
