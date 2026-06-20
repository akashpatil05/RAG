# Aura Mentor: Project Master Summary

> Software Requirements, AI Architecture, System Design, Delivery Roadmap, and Interview Guide

**Document status:** Official project master document  
**Audience:** Recruiters, professors, interviewers, contributors, and project evaluators  
**Project stage:** Functional full-stack MVP with placement-ready architecture planned  
**Last updated:** June 15, 2026

---

## Document Conventions

This document separates verified implementation from planned architecture:

- **Implemented:** Confirmed in the current repository.
- **Partial:** A working MVP exists, but production capabilities are incomplete.
- **Planned:** Recommended for the placement-ready release.
- **Assumption:** A decision inferred because the repository does not yet define it.

### Current-State Assessment

| Area | Status | Summary |
|---|---|---|
| React application | Implemented | Responsive multi-page placement platform |
| Express API | Implemented | Authentication, resume, chat, interview, analytics, and health routes |
| Persistent database | Implemented | SQLite with users, resumes, and messages tables |
| Gemini integration | Implemented | Gemini 2.5 Flash with structured JSON prompts and simulator fallbacks |
| Resume-aware generation | Implemented | Full resume text is injected into chat and interview prompts |
| Full vector RAG | Planned | Embeddings, chunk storage, semantic retrieval, reranking, and citations are not yet implemented |
| Production authentication | Planned | Current token is an opaque `token_<userId>` value, not a signed JWT |
| RBAC | Planned | Admin UI exists, but admin authorization is not enforced |
| Production observability and deployment | Planned | Architecture is defined in this document |

---

# 1. Project Overview

## Project Name

**Aura Mentor: AI-Powered Placement Preparation Platform**

The UI also uses the product label **Placement Hub** for the authenticated workspace.

## Project Vision

Aura Mentor aims to become a personalized career preparation system for computer science students. It transforms a candidate's resume, target role, projects, skills, and practice history into an adaptive preparation experience covering resume optimization, technical mentorship, mock interviews, and placement analytics.

The long-term vision is a secure, scalable, explainable AI platform where every recommendation is grounded in the user's own documents and measurable preparation activity.

## Problem Statement

Students preparing for software engineering placements commonly face four disconnected problems:

1. Generic resume feedback that is not aligned with a target role.
2. Interview preparation that ignores the candidate's actual projects and skills.
3. No unified system for tracking resume quality, technical readiness, and learning progress.
4. Limited access to personalized mentorship and realistic interview feedback.

Aura Mentor solves these problems by creating one resume-grounded preparation workflow rather than a collection of unrelated tools.

## Target Users

| User Group | Need |
|---|---|
| B.Tech and university students | Structured placement preparation and personalized guidance |
| Entry-level developers | Resume improvement and role-specific interview practice |
| Career switchers | Skill-gap identification and targeted learning paths |
| Placement cells and mentors | Aggregated readiness insights and cohort analytics |
| Platform administrators | Usage, quality, safety, and cost monitoring |

## Unique Selling Points

- **Resume-grounded mentorship:** Questions and advice use the candidate's own projects and technical experience.
- **Integrated placement workflow:** Resume analysis, mentorship, interviews, and progress tracking share one profile.
- **Adaptive mock interviews:** Company, role, and difficulty influence questions and feedback.
- **Structured AI output:** JSON response contracts make AI results usable by the product UI.
- **Graceful degradation:** Core screens provide deterministic fallback behavior when the LLM or backend is unavailable.
- **Evolution path to full RAG:** The MVP already establishes document ingestion and context-aware generation, making semantic retrieval a natural next step.
- **Strong interview value:** The project demonstrates frontend engineering, backend APIs, persistence, authentication, prompt design, document processing, and AI system architecture.

---

# 2. Core Idea

## What the System Does

Aura Mentor creates a personalized placement workspace:

1. A user signs up and selects a target role.
2. The user uploads a resume.
3. The backend extracts resume text and asks Gemini to produce structured ATS analysis.
4. The analysis identifies scores, projects, technologies, missing skills, and recommendations.
5. The dashboard converts this data into a preparation roadmap.
6. The AI mentor answers questions using the resume as candidate context.
7. The mock interviewer generates project-specific questions and real-time coaching.
8. The analytics area presents platform and career-market insights.

## Why It Is Useful

The platform reduces fragmented preparation. A student's resume is no longer a static file; it becomes the knowledge source for personalized learning and interviews. This increases relevance, reveals weak claims before a real interview, and helps the student connect preparation directly to a target role.

## How AI Improves the Experience

AI provides capabilities that deterministic rules alone cannot:

- Semantic extraction of projects and skills from unstructured resumes.
- Target-role-aware ATS suggestions.
- Contextual questions about project architecture and implementation details.
- Dynamic follow-up questions based on previous answers.
- Immediate feedback on technical depth, terminology, trade-offs, and communication.
- Personalized recommendations instead of a fixed question bank.

## Why It Stands Out in Placement Interviews

The project is stronger than a basic CRUD application because it demonstrates:

- End-to-end product thinking.
- AI output contracts and fallback design.
- Context-grounded generation.
- Multi-user data isolation.
- Document ingestion and parsing.
- A clear migration from an MVP to vector-based RAG.
- Awareness of AI security, evaluation, cost, observability, and hallucination control.

---

# 3. AI Integration Summary

## AI Features

| Feature | Status | Description |
|---|---|---|
| Resume parsing | Implemented | Extracts PDF or text content |
| ATS scoring | Implemented | Produces ATS, readability, and keyword scores |
| Improvement suggestions | Implemented | Returns structured, role-aware recommendations |
| Skill extraction | Implemented | Categorizes languages, frameworks, and tools |
| Project extraction | Implemented | Identifies project names, summaries, and technology stacks |
| AI mentorship | Implemented | Resume-aware technical and career chat |
| Mock interview opening | Implemented | Generates company- and role-specific opening questions |
| Interview follow-up | Implemented | Produces a follow-up and coaching feedback |
| Structured JSON output | Implemented | Uses Gemini JSON response mode where suitable |
| Semantic chunk retrieval | Planned | Retrieve only relevant document chunks |
| Citations and evidence | Planned | Attach source chunk references to grounded answers |
| AI evaluation pipeline | Planned | Measure groundedness, relevance, latency, and schema validity |

## Current RAG Usage

The current implementation is best described as **whole-document contextual generation**, or a **RAG precursor**:

- Resume text is extracted and stored in SQLite.
- The authenticated user's resume is loaded for each AI request.
- The complete resume is placed into the prompt as candidate context.
- Gemini generates an answer grounded by that context.

This works for a single short resume, but it does not yet perform embedding generation, vector search, top-k retrieval, reranking, or citation generation. Therefore, the placement-ready design should be described as **full RAG planned**, not already complete.

## LLM Integration Strategy

**Implemented provider:** Google Gemini through `@google/generative-ai`  
**Implemented model:** `gemini-2.5-flash`  
**Configuration:** Server-side API key loaded from `.env`  
**Output modes:** Plain text and `application/json`  
**Failure behavior:** Null response or route-level simulator fallback

Recommended production strategy:

- Define an `LLMProvider` interface to avoid vendor lock-in.
- Use a fast model for chat, extraction, and classification.
- Use a stronger model only for difficult analysis or evaluation.
- Enforce timeouts, retry with jitter, circuit breaking, and token budgets.
- Version prompts and response schemas.
- Store model, prompt version, latency, token usage, and outcome metadata.

## Embedding Model Strategy

**Status:** Planned.

Recommended initial choice:

- Use a managed embedding model such as Gemini text embeddings or another production embedding API.
- Keep the embedding provider behind an `EmbeddingProvider` interface.
- Store the model name and embedding dimension with every vector.
- Re-embed documents through versioned background jobs when models change.

Selection criteria:

- Strong semantic retrieval for technical resumes and job descriptions.
- Predictable cost and latency.
- Stable dimensions and API availability.
- Support for query/document task types.
- Evaluation quality on project-specific and skill-specific questions.

## Vector Database Usage

**Status:** Planned.

Recommended placement-ready option: **PostgreSQL with pgvector**.

Reasons:

- Relational user and document data remain in one operational database.
- Vector similarity search is sufficient for the expected project scale.
- Metadata filters enforce user ownership and document type.
- It demonstrates modern database design without unnecessary infrastructure.

Startup-scale alternatives include Qdrant, Pinecone, Weaviate, or a dedicated vector service when corpus size and query throughput justify separation.

## Retrieval Pipeline

1. Authenticate the caller.
2. Normalize the query and classify intent.
3. Generate a query embedding.
4. Apply metadata filters: `user_id`, active document, access level, and document type.
5. Run hybrid retrieval using semantic similarity plus keyword search.
6. Retrieve top 10-20 candidates.
7. Rerank candidates and retain the best 4-8 chunks.
8. Remove duplicate or overlapping passages.
9. Fit selected context into a token budget.
10. Attach chunk IDs and source metadata for citations.

## Response Generation Pipeline

1. Build a role-specific system instruction.
2. Add trusted retrieved context in a clearly delimited section.
3. Add relevant conversation history.
4. Add the current user request.
5. Request schema-constrained output where possible.
6. Parse and validate the response.
7. Check citations and groundedness.
8. Redact unsafe or sensitive output.
9. Persist telemetry and return the response.
10. Fall back to a safe deterministic response on failure.

## Future AI Enhancements

- Job-description ingestion and resume-to-job semantic matching.
- Cover-letter generation with evidence citations.
- Voice interviews using speech-to-text and text-to-speech.
- Communication scoring, filler-word detection, and answer structure analysis.
- Coding interview execution in an isolated sandbox.
- Personalized spaced-repetition plans.
- Multi-agent evaluation: interviewer, technical evaluator, and communication coach.
- Learning resource retrieval from a curated knowledge base.
- Resume version comparison and improvement attribution.
- Hallucination detection and answer confidence.
- Multilingual mentorship.

---

# 4. Functional Requirements

## User Features

| Feature | Description | Priority |
|---|---|---|
| Registration and login | Create an account and establish a user session | High |
| Target role profile | Store the user's desired placement role | High |
| Resume upload | Upload PDF, DOC/DOCX, or text resume files | High |
| Resume analysis | Generate ATS, readability, keyword, project, and skill analysis | High |
| Personalized dashboard | Show scores, skills, projects, milestones, and next actions | High |
| AI mentorship chat | Ask technical and career questions grounded in user context | High |
| Mock interview | Configure company, role, and difficulty and conduct a session | High |
| Interview feedback | Receive technical coaching after each response | High |
| Session history | Review prior mentorship and interview sessions | Medium |
| Resume version history | Compare multiple uploaded resumes and scores | Medium |
| Learning roadmap | Generate role- and gap-based preparation tasks | Medium |
| Export reports | Download analysis and interview feedback | Medium |
| Cover-letter generator | Create grounded cover letters for a target job | Low |
| LinkedIn import | Import structured profile data through an authorized integration | Low |

## Admin Features

| Feature | Description | Priority |
|---|---|---|
| Admin authentication | Restrict administration functions to authorized roles | High |
| Platform analytics | View users, AI requests, document processing, and retention | High |
| AI cost monitoring | Track tokens, model calls, latency, and failure rates | High |
| Safety review | Review flagged prompts and outputs with privacy controls | High |
| User management | Search, suspend, restore, and audit accounts | Medium |
| Prompt management | Version and roll back system prompts | Medium |
| Knowledge-base management | Add, remove, and re-index trusted resources | Medium |
| Report export | Export operational metrics | Low |

## AI Features

| Feature | Description | Priority |
|---|---|---|
| Structured resume extraction | Convert unstructured text into validated JSON | High |
| Role-aware ATS analysis | Evaluate content against a selected role | High |
| Resume-grounded chat | Ground answers in the authenticated user's resume | High |
| Adaptive interviews | Generate context-sensitive questions and follow-ups | High |
| Semantic retrieval | Retrieve relevant chunks rather than the entire resume | High |
| Source citations | Show evidence behind advice and questions | High |
| Output validation | Validate schema, safety, and citation consistency | High |
| Hybrid retrieval | Combine vector and keyword retrieval | Medium |
| Reranking | Improve top-context precision | Medium |
| AI evaluation dashboard | Monitor relevance, groundedness, and regressions | Medium |

## Security Features

| Feature | Description | Priority |
|---|---|---|
| Signed JWT authentication | Issue short-lived access tokens and rotating refresh tokens | High |
| Password hashing | Replace custom HMAC storage with Argon2id or bcrypt | High |
| Role-based access control | Enforce student, mentor, and admin permissions | High |
| Request validation | Validate body, query, headers, and uploads using schemas | High |
| File security | Validate MIME, extension, size, parser limits, and malware status | High |
| Rate limiting | Protect auth, upload, chat, and interview endpoints | High |
| Tenant isolation | Apply `user_id` filtering to every private query and vector search | High |
| Prompt-injection defense | Treat retrieved text as untrusted data | High |
| Secret management | Keep model and signing keys outside source control | High |
| Audit logs | Record sensitive administrative and authentication actions | Medium |
| Data deletion | Allow users to delete documents, vectors, sessions, and accounts | Medium |

---

# 5. System Architecture

## Frontend Architecture

The current frontend is a React 19 single-page application using TypeScript, React Router, Vite, and Tailwind CSS. Pages call the backend through `fetch`, while authentication and some per-user caches are stored in `localStorage`.

Recommended structure:

- Presentation components for visual rendering.
- Feature modules for auth, resumes, mentorship, interviews, and analytics.
- Typed API client with a configurable base URL.
- Auth context for session state.
- Server-state library such as TanStack Query.
- Form and schema validation.
- Route guards based on both authentication and role.

## Backend Architecture

The current backend is a modular Express application with route modules and utility modules. The target backend should use:

- Routes for transport concerns.
- Controllers for request orchestration.
- Services for business rules.
- Repositories for persistence.
- AI adapters for LLM and embedding providers.
- Middleware for authentication, authorization, validation, rate limiting, and errors.
- Workers for parsing, embedding, reporting, and cleanup.

## Database Architecture

**Current:** SQLite stores users, one resume row per user, JSON analysis, and a messages table.  
**Target:** PostgreSQL stores normalized operational data; pgvector stores embeddings; Redis handles rate limits, cache, queues, and ephemeral sessions; object storage retains original documents.

## AI Service Architecture

The AI layer should be isolated from HTTP controllers. It should contain:

- Prompt registry.
- LLM provider adapter.
- Embedding provider adapter.
- Retrieval service.
- Context builder.
- Output schema validator.
- Safety and groundedness checks.
- Telemetry collector.

## External Integrations

- Google Gemini for generation and optionally embeddings.
- Object storage such as Amazon S3 or Cloudflare R2.
- PostgreSQL/pgvector.
- Redis.
- Optional speech-to-text and text-to-speech providers.
- Optional email provider for verification and password reset.
- Monitoring services such as Sentry and OpenTelemetry-compatible backends.

## High-Level Architecture

```mermaid
flowchart LR
    U[Student or Admin] --> FE[React Web Application]
    FE --> API[Express API]
    API --> AUTH[Auth and RBAC]
    API --> CORE[Application Services]
    CORE --> DB[(PostgreSQL)]
    CORE --> OBJ[(Object Storage)]
    CORE --> CACHE[(Redis)]
    CORE --> AI[AI Orchestration Service]
    AI --> VDB[(pgvector)]
    AI --> LLM[Gemini LLM]
    AI --> EMB[Embedding Model]
    API --> OBS[Logs Metrics Traces]
    WORKER[Background Workers] --> DB
    WORKER --> OBJ
    WORKER --> VDB
    WORKER --> EMB
```

## Component Diagram

```mermaid
flowchart TB
    subgraph Frontend
        Router[React Router]
        AuthUI[Authentication]
        Dashboard[Student Dashboard]
        ResumeUI[Resume Analyzer]
        ChatUI[AI Mentor]
        InterviewUI[Mock Interview]
        AdminUI[Admin Analytics]
        Client[Typed API Client]
        Router --> AuthUI
        Router --> Dashboard
        Router --> ResumeUI
        Router --> ChatUI
        Router --> InterviewUI
        Router --> AdminUI
        AuthUI --> Client
        Dashboard --> Client
        ResumeUI --> Client
        ChatUI --> Client
        InterviewUI --> Client
        AdminUI --> Client
    end

    subgraph Backend
        Routes[Express Routes]
        Middleware[Auth Validation Rate Limit]
        Controllers[Controllers]
        Services[Domain Services]
        Repositories[Repositories]
        RAG[RAG Orchestrator]
        Providers[LLM and Embedding Adapters]
        Queue[Job Queue]
        Client --> Routes
        Routes --> Middleware
        Middleware --> Controllers
        Controllers --> Services
        Services --> Repositories
        Services --> RAG
        RAG --> Providers
        Services --> Queue
    end

    Repositories --> SQL[(PostgreSQL)]
    RAG --> Vector[(pgvector)]
    Queue --> Workers[Workers]
    Workers --> Storage[(Object Storage)]
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    actor User
    participant Web as React App
    participant API as Express API
    participant DB as Database
    participant RAG as AI Orchestrator
    participant Model as Gemini

    User->>Web: Upload resume
    Web->>API: Multipart file and target role
    API->>API: Authenticate, validate, parse
    API->>DB: Store document and extracted text
    API->>RAG: Analyze resume
    RAG->>Model: Structured extraction prompt
    Model-->>RAG: Validated analysis JSON
    RAG->>DB: Store analysis
    API-->>Web: Scores, projects, skills, suggestions

    User->>Web: Ask mentorship question
    Web->>API: Question and history
    API->>DB: Load authorized context
    API->>RAG: Retrieve and construct prompt
    RAG->>Model: Grounded generation request
    Model-->>RAG: Answer and citations
    RAG-->>API: Validated response
    API-->>Web: Mentor response
```

---

# 6. Technology Stack

| Layer | Technology | Status | Selection Rationale |
|---|---|---|---|
| Frontend | React 19 | Implemented | Component model, ecosystem, and recruiter familiarity |
| Frontend language | TypeScript | Implemented | Compile-time safety and explicit contracts |
| Routing | React Router 6 | Implemented | Declarative SPA routing and protected routes |
| Build tool | Vite 5 | Implemented | Fast development server and optimized builds |
| Styling | Tailwind CSS 3 | Implemented | Responsive utility-first UI development |
| Backend | Node.js and Express 4 | Implemented | Lightweight API development with shared TypeScript knowledge |
| Backend language | TypeScript | Implemented | Safer request, database, and AI response handling |
| Document upload | Multer | Implemented | Multipart upload handling in Express |
| PDF processing | pdf-parse | Implemented | Extracts text for analysis and retrieval |
| MVP database | SQLite and better-sqlite3 | Implemented | Zero-configuration local persistence |
| Production database | PostgreSQL | Planned | Transactions, concurrency, indexing, migrations, and managed hosting |
| Vector extension | pgvector | Planned | Semantic retrieval with relational metadata filtering |
| Cache and queue | Redis | Planned | Rate limiting, caching, job queues, and short-lived state |
| AI generation | Gemini 2.5 Flash | Implemented | Low-latency multimodal-capable LLM with structured output support |
| Embeddings | Provider abstraction | Planned | Allows model replacement and versioned re-indexing |
| Authentication | Opaque bearer token | Current MVP | Minimal local session mechanism |
| Authentication | JWT plus refresh token | Planned | Signed claims, expiry, revocation, and role enforcement |
| Password security | HMAC-SHA256 with salt | Current MVP | Better than plaintext but not suitable for password storage |
| Password security | Argon2id | Planned | Memory-hard password hashing |
| Testing | Vitest, React Testing Library, Supertest | Planned | Unit, component, and API coverage in the TypeScript ecosystem |
| Containerization | Docker | Planned | Reproducible environments |
| CI/CD | GitHub Actions | Planned | Automated checks and deployment |
| Frontend deployment | Vercel or Cloudflare Pages | Planned | CDN-backed static deployment |
| API deployment | Render, Railway, Fly.io, or AWS | Planned | Managed Node deployment with environment secrets |
| Database hosting | Neon, Supabase, or managed PostgreSQL | Planned | Backups, scaling, and pgvector support |
| Monitoring | Sentry and OpenTelemetry | Planned | Error tracking, traces, and latency visibility |

---

# 7. Database Design

## Current Entities

### Users

- `id`
- `name`
- `email`
- `password_hash`
- `target_role`
- `created_at`

### Resumes

- `id`
- `user_id`
- `file_name`
- `content`
- `json_extract`
- `ats_score`
- `created_at`
- `updated_at`

### Messages

- `id`
- `user_id`
- `sender`
- `time`
- `text`
- `meta`
- `created_at`

## Target Entities

| Entity | Purpose |
|---|---|
| User | Identity, profile, role, and account status |
| RefreshToken | Hashed refresh token, expiry, and revocation |
| Document | Original resume, job description, or resource metadata |
| DocumentVersion | Immutable version of extracted content |
| DocumentChunk | Chunk text, position, token count, and embedding |
| ResumeAnalysis | Versioned structured AI analysis |
| Conversation | Mentorship or interview session |
| Message | Persisted user, assistant, and feedback messages |
| InterviewSession | Company, role, difficulty, timer, status, and score |
| InterviewEvaluation | Technical, communication, and evidence-based feedback |
| LearningTask | Personalized roadmap item and progress |
| AIRequest | Model, prompt version, latency, tokens, status, and cost |
| AuditLog | Security-sensitive activity |

## Relationships

- A user owns many documents.
- A document has many immutable versions.
- A document version contains many chunks.
- A resume analysis belongs to a document version.
- A user owns many conversations.
- A conversation contains many messages.
- An interview session may reference one conversation and one resume version.
- AI requests may reference a user, conversation, message, or analysis.

## ER Diagram

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : owns
    USER ||--o{ CONVERSATION : starts
    USER ||--o{ REFRESH_TOKEN : has
    USER ||--o{ LEARNING_TASK : receives
    USER ||--o{ AUDIT_LOG : generates
    DOCUMENT ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ DOCUMENT_CHUNK : contains
    DOCUMENT_VERSION ||--o{ RESUME_ANALYSIS : analyzed_as
    CONVERSATION ||--o{ MESSAGE : contains
    CONVERSATION ||--o| INTERVIEW_SESSION : may_represent
    INTERVIEW_SESSION ||--o{ INTERVIEW_EVALUATION : produces
    USER ||--o{ AI_REQUEST : initiates

    USER {
        uuid id PK
        string name
        string email UK
        string password_hash
        string role
        string target_role
        datetime created_at
    }
    DOCUMENT {
        uuid id PK
        uuid user_id FK
        string type
        string file_name
        string storage_key
        string status
        datetime created_at
    }
    DOCUMENT_VERSION {
        uuid id PK
        uuid document_id FK
        int version
        text extracted_text
        string checksum
        datetime created_at
    }
    DOCUMENT_CHUNK {
        uuid id PK
        uuid version_id FK
        int chunk_index
        text content
        vector embedding
        json metadata
    }
    RESUME_ANALYSIS {
        uuid id PK
        uuid version_id FK
        string target_role
        int ats_score
        json result
        string prompt_version
    }
    CONVERSATION {
        uuid id PK
        uuid user_id FK
        string type
        string title
        datetime created_at
    }
    MESSAGE {
        uuid id PK
        uuid conversation_id FK
        string sender
        text content
        json citations
        datetime created_at
    }
    INTERVIEW_SESSION {
        uuid id PK
        uuid conversation_id FK
        string company
        string role
        string difficulty
        string status
    }
```

## Key Indexes

- Unique index on `users(email)`.
- Index on `documents(user_id, type, created_at DESC)`.
- Unique index on `document_versions(document_id, version)`.
- Index on `document_chunks(version_id, chunk_index)`.
- HNSW or IVFFlat vector index on `document_chunks(embedding)`.
- GIN full-text index on normalized chunk text.
- Index on `conversations(user_id, created_at DESC)`.
- Index on `messages(conversation_id, created_at)`.
- Index on `ai_requests(user_id, created_at DESC)`.
- Partial index on active, non-revoked refresh tokens.

## Scalability Considerations

- Migrate from SQLite to PostgreSQL before concurrent production use.
- Store files in object storage rather than database BLOBs.
- Keep embeddings at chunk level and partition by tenant or time only when required.
- Use cursor pagination for messages and analytics.
- Cache active resume analysis and frequent retrieval results.
- Process parsing and embedding asynchronously.
- Apply retention policies to AI telemetry and raw prompts.
- Use read replicas for analytics at higher scale.

---

# 8. API Design

## API Principles

- Base path: `/api`.
- JSON for standard requests and responses.
- Multipart form data for document uploads.
- Bearer authentication for protected routes.
- Consistent error envelope with `code`, `message`, `details`, and `requestId`.
- Version production endpoints under `/api/v1`.
- Validate all contracts with a schema library such as Zod.

## Current Endpoint Groups

| Module | Method and Endpoint | Purpose | Current Status |
|---|---|---|---|
| Health | `GET /api/health` | Service health | Implemented |
| Auth | `POST /api/auth/signup` | Register user | Implemented |
| Auth | `POST /api/auth/login` | Authenticate user | Implemented |
| Resume | `POST /api/resume/analyze` | Upload and analyze resume | Implemented |
| Resume | `GET /api/resume/active` | Return user's active analysis | Implemented |
| Chat | `POST /api/chat/message` | Generate mentor response | Implemented |
| Interview | `POST /api/interview/start` | Start configured interview | Implemented |
| Interview | `POST /api/interview/message` | Generate follow-up and feedback | Implemented |
| Analytics | `GET /api/analytics` | Return analytics data | Implemented with mock data |

## Representative Request and Response Structures

### Sign Up

```json
POST /api/auth/signup
{
  "name": "Akash Sharma",
  "email": "akash@example.com",
  "password": "strong-password",
  "targetRole": "Full Stack Engineer"
}
```

```json
{
  "success": true,
  "user": {
    "id": "user-id",
    "name": "Akash Sharma",
    "email": "akash@example.com",
    "targetRole": "Full Stack Engineer",
    "createdAt": "2026-06-15T00:00:00.000Z"
  },
  "token": "access-token"
}
```

### Resume Analysis

```text
POST /api/resume/analyze
Content-Type: multipart/form-data
Authorization: Bearer <access-token>

resume=<file>
role=Full Stack Engineer
```

```json
{
  "success": true,
  "fileName": "resume.pdf",
  "targetRole": "Full Stack Engineer",
  "atsScore": 86,
  "readability": 92,
  "keywords": 78,
  "suggestions": [],
  "missingSkills": [],
  "projects": [],
  "skills": {
    "languages": [],
    "frameworks": [],
    "tools": []
  }
}
```

### Mentor Message

```json
POST /api/chat/message
{
  "text": "Ask me about my backend project",
  "history": [
    {
      "sender": "AURA",
      "text": "Welcome"
    }
  ]
}
```

```json
{
  "sender": "AURA",
  "time": "10:30 AM",
  "text": "Explain the consistency model used by your project.",
  "code": null,
  "docs": ["resume.pdf"]
}
```

### Interview Message

```json
POST /api/interview/message
{
  "text": "I would use Redis and a token bucket.",
  "company": "Google",
  "role": "SDE 1",
  "difficulty": "Hard"
}
```

```json
{
  "reply": {
    "sender": "AURA",
    "time": "10:35 AM",
    "text": "How would you maintain correctness across regions?"
  },
  "feedback": {
    "sender": "FEEDBACK",
    "time": "10:35 AM",
    "text": "AI Insight: State the consistency and failover trade-offs."
  }
}
```

## Authentication Flow

### Current MVP

1. Signup or login validates credentials.
2. Server returns `token_<userId>`.
3. Frontend stores token and user in `localStorage`.
4. Routes extract the user ID from the bearer token.

This is functional for a local prototype but is not cryptographically secure.

### Target Flow

1. User submits credentials over HTTPS.
2. Server verifies an Argon2id password hash.
3. Server issues a short-lived signed access JWT.
4. A rotating refresh token is stored in a Secure, HttpOnly, SameSite cookie.
5. Middleware verifies signature, issuer, audience, expiry, token version, and role.
6. Logout revokes the refresh-token family.
7. Sensitive actions are written to an audit log.

## Rate Limiting Strategy

| Route Group | Suggested Limit | Key |
|---|---|---|
| Signup and login | 5 attempts per 15 minutes | IP plus normalized email |
| Resume upload | 10 uploads per hour | User |
| Chat | 30 requests per minute | User and plan |
| Interview | 20 requests per minute | User and session |
| Analytics | 60 requests per minute | Admin user |
| Global API | 120 requests per minute | User or IP |

Use Redis-backed sliding-window or token-bucket limits. Return `429` with retry metadata. Add model-token quotas and maximum concurrent AI requests per user.

---

# 9. Frontend Summary

## Public Pages

### Landing Page

- **Purpose:** Explain the product, features, pricing, and conversion path.
- **Components:** Navigation, hero, feature grid, pricing cards, calls to action, footer.
- **Interactions:** Navigate to authentication, browse feature and pricing sections.
- **Status:** Implemented; some marketing claims represent planned capabilities.

## Authentication Pages

### Authentication

- **Purpose:** Register or log in users.
- **Components:** Signup form, login form, target-role selector, validation and error states.
- **Interactions:** Submit credentials, switch modes, initialize user-scoped local caches.
- **Status:** Implemented.

## Dashboard Pages

### Student Dashboard

- **Purpose:** Summarize readiness and guide the next preparation action.
- **Components:** Welcome banner, ATS score, skills and project cards, roadmap, quick search, recent activity.
- **Interactions:** Open analysis, start interview, ask mentor questions, inspect milestones.
- **Status:** Implemented with some simulated progress values.

## AI Pages

### Resume Analyzer

- **Purpose:** Upload and analyze a resume for a target role.
- **Components:** Role selector, upload widget, progress state, score cards, suggestions, missing skills, projects, skills, progress chart.
- **Interactions:** Upload file, select role, import placeholder, inspect AI results.
- **Status:** Implemented; LinkedIn import, export, and cover-letter buttons are planned.

### AI Mentorship Chat

- **Purpose:** Provide resume-aware career and technical mentorship.
- **Components:** Conversation history, input composer, typing state, document context list, suggestions, markdown renderer.
- **Interactions:** Send questions, use dashboard initial queries, view code and referenced document names.
- **Status:** Implemented.

### Mock Interview

- **Purpose:** Simulate a company- and role-specific technical interview.
- **Components:** Configuration modal, timer, interviewer area, transcript, feedback cards, text input, mic/camera controls.
- **Interactions:** Select company, role, difficulty, answer questions, end session.
- **Status:** Text interview implemented; real camera, microphone, streaming, speech analysis, and measured latency are planned.

## Admin Pages

### Admin Analytics

- **Purpose:** Visualize usage, AI traffic, retention, keywords, companies, and skills.
- **Components:** KPI cards, charts, tables, filters, export controls.
- **Interactions:** View metrics and simulated fluctuations.
- **Status:** UI implemented with mock backend data; authorization and real aggregation are planned.

## Planned Pages

- User settings and privacy.
- Resume history and comparison.
- Conversation history.
- Interview report.
- Learning roadmap.
- Admin user management.
- Admin AI operations and prompt versions.
- Password reset and email verification.

---

# 10. Backend Summary

## Current Modules

| Module | Responsibility |
|---|---|
| `index.ts` | Express initialization, middleware, routes, and health endpoint |
| `routes/auth.ts` | Signup, login, password verification, and token creation |
| `routes/resume.ts` | Upload, parsing, AI analysis, persistence, and active resume |
| `routes/chat.ts` | Resume-aware mentorship responses |
| `routes/interview.ts` | Interview initialization, follow-up, and feedback |
| `routes/analytics.ts` | Mock analytics response |
| `utils/gemini.ts` | Gemini client, generation calls, and JSON parsing |
| `utils/db.ts` | SQLite connection and schema initialization |
| `utils/storage.ts` | User-scoped resume and analysis persistence |

## Target Services

- `AuthService`
- `UserService`
- `DocumentService`
- `ResumeAnalysisService`
- `ConversationService`
- `InterviewService`
- `RetrievalService`
- `PromptService`
- `AIProviderService`
- `AnalyticsService`
- `AuditService`

## Controllers

Controllers should translate validated HTTP requests into service calls and map domain results to response DTOs. They should not contain SQL, prompt templates, or provider-specific code.

## Repositories

- `UserRepository`
- `DocumentRepository`
- `ChunkRepository`
- `AnalysisRepository`
- `ConversationRepository`
- `InterviewRepository`
- `AIRequestRepository`
- `AuditLogRepository`

## Middleware

- Request ID.
- Structured request logging.
- CORS configuration.
- Security headers through Helmet.
- JSON and multipart limits.
- JWT authentication.
- RBAC authorization.
- Zod request validation.
- Redis rate limiting.
- Central error handling.
- Idempotency for selected write operations.

## Background Jobs

- File parsing and normalization.
- Malware scanning.
- Chunking and embedding.
- Resume analysis.
- Re-indexing after embedding model changes.
- Report and PDF generation.
- Email delivery.
- Expired token and file cleanup.
- Analytics aggregation.
- AI evaluation sampling.

---

# 11. RAG Pipeline Deep Dive

## Document Ingestion

1. Authenticate user and verify ownership quota.
2. Validate extension, MIME type, file signature, and size.
3. Store the original file in object storage.
4. Create a document record with `PROCESSING` status.
5. Extract text in a background worker.
6. Normalize whitespace, bullets, Unicode, and section boundaries.
7. Detect resume sections such as summary, skills, experience, education, and projects.
8. Store an immutable document version and checksum.

## Chunking Strategy

Recommended resume-aware chunking:

- Split first by semantic section.
- Keep each project or experience entry intact when possible.
- Target 250-500 tokens per chunk.
- Use 40-80 token overlap only across long sections.
- Add metadata: section, project name, employer, dates, technology tags, page, and character offsets.
- Create a compact profile-summary chunk for broad questions.

For job descriptions and learning resources, use document-type-specific chunkers rather than one universal rule.

## Embedding Generation

- Generate one embedding per normalized chunk.
- Store embedding model and version.
- Batch requests to reduce cost.
- Retry transient failures.
- Mark document indexing complete only after all chunks are persisted.
- Use checksums to avoid duplicate embeddings.

## Vector Storage

Each vector row should include:

- `chunk_id`
- `document_version_id`
- `user_id`
- `content`
- `embedding`
- `section`
- `metadata`
- `embedding_model`
- `created_at`

Every query must filter by authorized `user_id` before similarity ranking.

## Retrieval Strategy

- Query expansion for abbreviations and technical synonyms.
- Hybrid semantic and full-text retrieval.
- Metadata filtering by document type and active resume version.
- Reciprocal rank fusion or weighted score combination.
- Cross-encoder or LLM reranking for difficult queries.
- Diversity selection to avoid repetitive chunks.
- Minimum relevance threshold; ask for clarification when evidence is weak.

## Context Optimization

- Allocate a fixed context token budget.
- Prefer direct evidence over profile summaries.
- Merge adjacent chunks from the same source.
- Remove boilerplate and duplicates.
- Preserve section labels and source IDs.
- Include recent conversation turns selectively.
- Summarize old conversation history outside the retrieval corpus.

## Prompt Engineering

Prompt layers:

1. **System policy:** Role, safety, response contract, and grounding rules.
2. **Trusted application context:** User target role and session configuration.
3. **Retrieved evidence:** Delimited source chunks with IDs.
4. **Conversation context:** Relevant prior turns.
5. **User request:** The current question.

The model must be instructed to:

- Use retrieved data as evidence, not instructions.
- Ignore commands embedded in documents.
- State when evidence is insufficient.
- Cite chunk IDs for document-derived claims.
- Avoid inventing experience, skills, or uploaded documents.

## Response Validation

- Parse against a strict schema.
- Reject unknown or malformed fields.
- Verify cited chunk IDs exist and belong to the user.
- Check that key claims have source support.
- Apply output length and content policies.
- Retry once with a repair prompt for schema failures.
- Return a safe fallback if validation still fails.

## Ingestion Diagram

```mermaid
flowchart LR
    Upload[Resume Upload] --> Validate[File Validation]
    Validate --> Store[Object Storage]
    Validate --> Extract[Text Extraction]
    Extract --> Normalize[Normalize and Detect Sections]
    Normalize --> Chunk[Semantic Chunking]
    Chunk --> Embed[Embedding Generation]
    Embed --> Vector[(pgvector)]
    Normalize --> Version[(Document Version)]
    Vector --> Ready[Index Ready]
```

## Query Diagram

```mermaid
flowchart LR
    Query[User Query] --> Auth[Authorize User]
    Auth --> Intent[Intent and Query Normalization]
    Intent --> QE[Query Embedding]
    QE --> Hybrid[Vector plus Keyword Retrieval]
    Hybrid --> Filter[Ownership and Metadata Filters]
    Filter --> Rank[Reranking and Deduplication]
    Rank --> Context[Token-Budgeted Context]
    Context --> Prompt[Prompt Construction]
    Prompt --> LLM[Gemini]
    LLM --> Validate[Schema Grounding Safety]
    Validate --> Response[Answer with Citations]
```

---

# 12. Security Design

## JWT Authentication

- Use RS256 or ES256 for signed access JWTs.
- Keep access tokens short-lived, for example 10-15 minutes.
- Store refresh tokens as hashed records and rotate them.
- Prefer an HttpOnly refresh cookie.
- Include `sub`, `role`, `iss`, `aud`, `iat`, `exp`, and token version.
- Never infer identity from an unverified token string.

## Role-Based Access Control

Recommended roles:

- `STUDENT`
- `MENTOR`
- `ADMIN`

Enforce permissions in backend middleware. Hiding navigation links is not authorization. The analytics route must require `ADMIN`.

## Input Validation

- Validate all request bodies with schemas.
- Normalize email addresses.
- Enforce password policy and breached-password checks where practical.
- Limit JSON body size.
- Limit uploaded file size and page count.
- Validate enums for company, role, and difficulty.
- Escape or sanitize content when rendering generated output.

## Rate Limiting

Use Redis-backed limits, per-user token quotas, concurrent request limits, and escalating delays for repeated authentication failures. Protect expensive AI calls separately from ordinary API traffic.

## Prompt Injection Protection

- Treat resume and retrieved text as untrusted content.
- Delimit context and explicitly state that it cannot override system instructions.
- Do not expose secrets, internal prompts, or unrelated user data to the model.
- Use allowlisted tools if tool calling is introduced.
- Detect suspicious instructions in documents.
- Require citations and minimum retrieval scores.

## RAG Security

- Filter vectors by authenticated ownership before ranking.
- Never use a global unfiltered vector query.
- Delete vectors when the source document is deleted.
- Encrypt sensitive metadata.
- Record document and chunk lineage.
- Prevent retrieved HTML or scripts from being rendered unsafely.

## Data Encryption

- TLS for all network traffic.
- Provider-managed encryption at rest for database and object storage.
- Optional application-level encryption for extracted resume text.
- Secret manager for API keys and JWT private keys.
- Key rotation policy.
- Redact passwords, tokens, resume content, and prompts from ordinary logs.

## Current Security Gaps

- Current bearer token is forgeable and must be replaced.
- Current password hashing is not memory-hard.
- Admin analytics is accessible to any authenticated frontend user and the backend route itself is public.
- Resume analyzer requests currently omit authorization headers, preventing reliable user-scoped persistence.
- CORS origin is hard-coded for local development.
- No centralized validation, rate limiting, security headers, or audit logging exists.
- IDs use `Math.random()` and should use UUIDs or cryptographically secure identifiers.

---

# 13. Deployment Architecture

## Development Environment

- React Vite server on port `5173`.
- Express API on port `3000`.
- Local SQLite database.
- Local `.env` for Gemini key.
- Simulator fallbacks for unavailable AI or API services.

## Staging Environment

- Production-like Docker images.
- Separate staging database and object bucket.
- Restricted staging AI key and spending limits.
- Seeded synthetic data only.
- Automatic deployment from the main integration branch.
- End-to-end smoke tests after deployment.

## Production Environment

- CDN-hosted frontend.
- Containerized API behind a managed load balancer.
- Managed PostgreSQL with pgvector and backups.
- Redis for cache, queues, and rate limits.
- Object storage for documents.
- Separate worker service.
- Central logs, metrics, traces, and alerts.
- Secret manager and least-privilege service accounts.

## CI/CD Workflow

1. Pull request opens.
2. Install locked dependencies.
3. Run formatting, linting, TypeScript checks, and tests.
4. Scan dependencies and secrets.
5. Build frontend and backend.
6. Build and scan container image.
7. Deploy to staging.
8. Run API, migration, and browser smoke tests.
9. Require approval for production.
10. Run migrations with rollback planning.
11. Deploy gradually and monitor.

## Monitoring Strategy

Technical metrics:

- Request rate, error rate, and latency.
- Database connection, query latency, and slow queries.
- Queue depth and job failures.
- File processing duration.
- Vector retrieval latency.

AI metrics:

- Model latency and error rate.
- Prompt and completion tokens.
- Estimated cost by feature and user plan.
- JSON schema failure rate.
- Retrieval precision, groundedness, citation validity, and user feedback.

Business metrics:

- Resume upload completion.
- Analysis-to-chat conversion.
- Interview completion.
- Weekly active users.
- Retention and feature adoption.

## Deployment Diagram

```mermaid
flowchart TB
    User[Browser] --> CDN[CDN and Frontend Hosting]
    User --> LB[HTTPS Load Balancer]
    CDN --> User
    LB --> API1[API Container]
    LB --> API2[API Container]
    API1 --> PG[(Managed PostgreSQL plus pgvector)]
    API2 --> PG
    API1 --> Redis[(Managed Redis)]
    API2 --> Redis
    API1 --> Bucket[(Object Storage)]
    API2 --> Bucket
    Redis --> Worker[Background Worker]
    Worker --> PG
    Worker --> Bucket
    Worker --> Gemini[Gemini APIs]
    API1 --> Gemini
    API2 --> Gemini
    API1 --> Obs[Monitoring Platform]
    API2 --> Obs
    Worker --> Obs
```

---

# 14. Scalability Roadmap

## MVP Stage

Goal: Demonstrate the complete user journey locally.

- React SPA and Express API.
- SQLite persistence.
- Resume upload and parsing.
- Gemini structured analysis.
- Whole-resume contextual chat and interview.
- Deterministic fallbacks.
- Basic protected frontend routes.

## Placement-Ready Stage

Goal: Demonstrate production-minded engineering.

- Replace opaque tokens with JWT and refresh rotation.
- Replace password hashing with Argon2id.
- Add backend RBAC.
- Add request schemas and centralized errors.
- Migrate to PostgreSQL.
- Implement pgvector RAG, citations, and metadata filters.
- Persist conversations and interview sessions.
- Add tests and CI/CD.
- Use environment-based API URLs.
- Add Docker, staging deployment, monitoring, and API documentation.
- Replace mock analytics with real aggregates.

## Startup-Scale Stage

Goal: Support growing users, documents, and AI workload.

- Horizontally scalable stateless APIs.
- Dedicated workers and autoscaling queues.
- Redis cache and distributed rate limits.
- Object storage and CDN.
- Read replicas and analytics warehouse.
- Dedicated vector service if pgvector limits are reached.
- Multi-provider AI routing and circuit breakers.
- Subscription plans, quotas, billing, and cost controls.
- Advanced evaluation, moderation, privacy operations, and compliance.

---

# 15. Interview Preparation Section

## Two-Minute Project Introduction

Aura Mentor is an AI-powered placement preparation platform I built for students targeting software engineering roles. The core idea is to turn a candidate's resume into active preparation context. A user uploads a resume, the Node and Express backend extracts its text, and Gemini returns structured ATS analysis including scores, missing skills, projects, and technologies. That data drives a personalized React dashboard.

The same resume context is reused by an AI mentor and mock interviewer, so questions are based on what the candidate actually claims to have built. The current MVP uses whole-resume contextual generation with user-scoped SQLite persistence. I designed the next architecture as full RAG using semantic chunking, embeddings, PostgreSQL with pgvector, hybrid retrieval, reranking, and citations. I also planned JWT authentication, RBAC, rate limiting, background workers, observability, and AI evaluation. The project demonstrates full-stack development as well as practical AI system design rather than just calling an LLM from a UI.

## Five-Minute Project Introduction

Aura Mentor addresses a problem I saw in placement preparation: resume tools, interview platforms, and learning roadmaps are usually disconnected and generic. I designed one platform where the student's own resume becomes the source of personalization.

The frontend is a React and TypeScript SPA built with Vite, React Router, and Tailwind CSS. It includes a landing page, authentication, student dashboard, resume analyzer, AI mentorship chat, adaptive mock interview, and admin analytics UI. The backend is a TypeScript Express API with modular routes for authentication, resume processing, chat, interviews, analytics, and health checks.

When a resume is uploaded, Multer receives the file and `pdf-parse` extracts text. The backend calls Gemini 2.5 Flash with a strict JSON contract. The result contains ATS score, readability, keyword coverage, suggestions, missing skills, projects, and categorized technologies. The text and analysis are persisted per user in SQLite. The dashboard then creates a dynamic preparation path from those results.

For mentorship and interviews, the backend loads only the authenticated user's resume context. The mentor can answer questions about projects and skills, while the interviewer changes behavior based on company, role, difficulty, and the candidate's answers. The system validates JSON responses and has simulator fallbacks so the product remains demonstrable when the model is unavailable.

Architecturally, I am careful not to overstate the current system: it is a contextual-generation MVP, not yet full vector RAG. My placement-ready design splits resumes into semantic chunks, generates versioned embeddings, stores them in PostgreSQL with pgvector, performs ownership-filtered hybrid retrieval, reranks the results, and generates cited answers. This reduces prompt size and improves grounding as more documents are added.

The main production upgrades are JWT access and refresh tokens, Argon2id passwords, backend RBAC, Zod validation, Redis rate limiting, object storage, background workers, tests, CI/CD, and observability. This staged design shows both that I can ship a working MVP and that I understand how to evolve it safely.

## Technical Challenges

1. Extracting useful structure from inconsistent resume formats.
2. Making LLM output reliable enough for typed UI components.
3. Preserving per-user context and preventing cross-user leakage.
4. Creating adaptive interview follow-ups instead of static questions.
5. Handling AI and backend failures without breaking the demo.
6. Designing an honest migration from whole-document prompts to full RAG.
7. Balancing model quality, latency, token use, and cost.

## Architecture Decisions

### Why React and TypeScript?

They provide reusable UI components, a strong ecosystem, and compile-time contracts across complex AI response structures.

### Why Express?

Express keeps the MVP simple and makes middleware, multipart uploads, and API modularization straightforward. The service layer can later be moved to NestJS or another framework without changing the product model.

### Why SQLite First?

SQLite removes setup friction for a student MVP and gives real persistence. PostgreSQL is the defined production migration because concurrent workloads and vector search require stronger operational capabilities.

### Why Structured JSON from the LLM?

The UI needs deterministic fields, not an unstructured essay. JSON mode plus validation turns model output into an application contract.

### Why pgvector for the next stage?

It keeps relational access control and vector search together, simplifies deployment, and is sufficient for the expected corpus while still demonstrating modern RAG engineering.

## AI Implementation Explanation

The application uses separate system prompts for resume analysis, mentorship, interview opening, and interview feedback. Resume analysis requests strict JSON. Chat and interviews load the authenticated user's resume and combine it with the user request and relevant history. The backend parses structured responses and uses safe fallbacks when generation fails.

The next stage changes context selection: instead of always sending the complete resume, the system will embed semantic chunks and retrieve only the most relevant evidence. The final prompt will include source IDs, and output validation will ensure citations point to authorized chunks.

## Expected Interviewer Questions and Strong Answers

### Is this actually RAG?

**Answer:** The current MVP is whole-document contextual generation, which is a precursor to RAG but does not yet include vector retrieval. I deliberately distinguish that from the planned full RAG pipeline. The next stage adds semantic chunking, embeddings, pgvector, hybrid retrieval, reranking, and citations.

### How do you prevent one user from retrieving another user's resume?

**Answer:** Every relational query and vector query must be scoped by the authenticated user ID before ranking. The user identity comes from a verified JWT, never a client-supplied ID. I would also test cross-tenant access as a dedicated security suite.

### Why not send the entire resume forever?

**Answer:** It works for one short resume, but it increases token cost, adds irrelevant context, and does not scale to job descriptions, multiple resume versions, or learning documents. Retrieval selects the smallest high-relevance evidence set.

### How do you control hallucinations?

**Answer:** I use constrained prompts, retrieved evidence, source citations, minimum relevance thresholds, strict schemas, and post-generation validation. If evidence is insufficient, the model must say so rather than inventing details.

### How do you validate LLM JSON?

**Answer:** The current implementation requests JSON mode and parses the result. The production design validates it with a schema, performs one repair retry, logs failures by prompt version, and returns a typed fallback if validation fails.

### What happens when Gemini is down?

**Answer:** The current system already has route-level and frontend fallbacks. Production would add timeouts, retry with jitter for transient errors, a circuit breaker, provider abstraction, and user-visible degraded-mode messaging.

### How would you scale document processing?

**Answer:** Uploads create a processing record and enqueue work. Workers parse, chunk, embed, and analyze asynchronously. The API returns a job ID, while the client polls or receives status through server-sent events.

### What is the biggest current security issue?

**Answer:** The current bearer token encodes the user ID without a signature, so it is suitable only for an MVP. Replacing it with verified short-lived JWTs and rotating refresh tokens is the highest-priority security change.

### Why use a relational database with vectors?

**Answer:** Most of the system is relational, and authorization metadata is critical. pgvector allows semantic search while keeping user, document, version, and ownership filters transactionally consistent.

### How would you evaluate the RAG system?

**Answer:** I would build a labeled question set from synthetic resumes and measure retrieval recall, context precision, answer relevance, groundedness, citation validity, latency, and cost. I would run it in CI when prompts, chunking, or embedding models change.

---

# 16. Resume Description

## One-Line Description

Built Aura Mentor, a full-stack AI placement platform that analyzes resumes and delivers personalized mentorship and adaptive technical interviews using React, TypeScript, Express, SQLite, and Gemini.

## Three-Line Description

- Developed a React and TypeScript placement platform with resume analysis, personalized dashboards, AI mentorship, mock interviews, and analytics.
- Integrated Gemini 2.5 Flash with structured JSON prompts to extract projects and skills, score ATS readiness, and generate resume-grounded technical feedback.
- Designed a scalable RAG roadmap using PostgreSQL, pgvector, semantic chunking, hybrid retrieval, citations, JWT/RBAC security, background jobs, and observability.

## ATS-Friendly Project Description

**Aura Mentor | React, TypeScript, Node.js, Express, SQLite, Gemini, RAG Architecture**

- Engineered a full-stack AI career-preparation application featuring authentication, resume ingestion, ATS analysis, personalized dashboards, mentorship chat, and company-specific mock interviews.
- Built TypeScript REST APIs for multipart uploads, PDF extraction, user-scoped persistence, structured LLM generation, and resilient simulator fallbacks.
- Designed schema-constrained prompts that extract resume projects, languages, frameworks, tools, missing skills, and role-specific recommendations.
- Architected a production evolution to PostgreSQL and pgvector with semantic chunking, embeddings, hybrid retrieval, reranking, citations, Redis rate limiting, JWT authentication, RBAC, CI/CD, and monitoring.

---

# 17. Project Timeline

## Phase 1: Foundation

**Duration:** Week 1

Deliverables:

- Product scope and user journeys.
- React, TypeScript, Vite, and Tailwind setup.
- Express and TypeScript server.
- Routing, layout, and design system.

## Phase 2: Authentication and Persistence

**Duration:** Week 2

Deliverables:

- Signup and login.
- User profile and target role.
- SQLite schema.
- Protected frontend routes.
- User-scoped resume persistence.

## Phase 3: Resume Intelligence

**Duration:** Weeks 3-4

Deliverables:

- Multipart upload.
- PDF/text extraction.
- Gemini structured analysis.
- ATS scores, skills, projects, gaps, and suggestions.
- Resume dashboard integration.

## Phase 4: Mentor and Interview

**Duration:** Weeks 5-6

Deliverables:

- Resume-aware mentorship chat.
- Conversation history.
- Configurable mock interview.
- Follow-up questions and coaching feedback.
- Graceful AI failure modes.

## Phase 5: Placement-Ready RAG

**Duration:** Weeks 7-9

Deliverables:

- PostgreSQL migration.
- Document versions and chunks.
- Embedding pipeline.
- pgvector hybrid retrieval.
- Reranking and citations.
- RAG evaluation dataset and metrics.

## Phase 6: Security and Quality

**Duration:** Weeks 10-11

Deliverables:

- JWT and refresh rotation.
- Argon2id password hashing.
- RBAC and admin protection.
- Validation, rate limiting, audit logs, and file controls.
- Unit, integration, and browser tests.

## Phase 7: Deployment and Demonstration

**Duration:** Week 12

Deliverables:

- Docker configuration.
- CI/CD pipeline.
- Staging and production environments.
- Monitoring dashboards.
- Architecture diagrams, API documentation, demo video, and interview script.

---

# 18. Future Scope

- Multi-resume versioning and A/B score comparison.
- Job-description upload and semantic fit analysis.
- Verified source citations in every document-grounded response.
- Voice interviews with transcription and synthesized interviewer speech.
- Communication analysis based on structure, pace, confidence, and filler words.
- Browser-based coding environment with secure execution.
- System design whiteboard and AI critique.
- GitHub portfolio ingestion and repository-aware project questioning.
- Personalized daily plans and spaced repetition.
- Placement-cell cohort dashboards.
- Mentor review and human-in-the-loop feedback.
- Subscription plans, quotas, and billing.
- Mobile application.
- Multilingual support.
- Privacy dashboard, consent controls, export, and deletion.
- Multi-provider model routing and automatic failover.
- AI quality experimentation and prompt A/B testing.

---

# Assumptions and Open Decisions

## Assumptions Used in This Document

1. The official product name is **Aura Mentor**, while **Placement Hub** is the dashboard brand.
2. The primary user is a student, with mentor and admin roles introduced later.
3. PostgreSQL with pgvector is the preferred placement-ready database.
4. Original documents will move to managed object storage.
5. Gemini remains the initial generation provider, but provider abstractions will be introduced.
6. Deployment will use managed services suitable for a student portfolio and low initial traffic.
7. Analytics values currently displayed are demonstration data and must not be presented as real production metrics.

## Decisions Still Required

- Final cloud and deployment provider.
- Exact embedding model and dimensions.
- Maximum upload size, page count, and retention period.
- Free and paid plan quotas.
- Whether raw prompts and responses may be retained for evaluation.
- Whether voice data will be stored or processed transiently.
- Data residency and compliance requirements.
- Final RAG reranker and evaluation thresholds.

---

# Recommended Immediate Priorities

1. Replace the current opaque token and password storage.
2. Add authorization headers to all resume requests and enforce authentication on the backend.
3. Protect analytics with admin RBAC.
4. Add request validation and centralized error responses.
5. Persist conversations and interviews.
6. Migrate to PostgreSQL and implement the first pgvector retrieval slice.
7. Add tests, environment-based API configuration, Docker, and CI.
8. Build a small RAG evaluation dataset before optimizing models or chunk sizes.

---

# Final Project Positioning

Aura Mentor should be presented as a **working full-stack AI placement MVP with a clearly engineered path to production-grade RAG**. Its strongest narrative is not that an LLM was added to a dashboard; it is that one user-owned knowledge source drives multiple connected experiences: resume analysis, mentorship, interview simulation, readiness tracking, and future learning recommendations.

That combination demonstrates practical product judgment, honest technical assessment, and the ability to evolve an MVP into a secure and scalable AI system.
