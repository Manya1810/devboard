# DevBoard: An AI-Powered DevOps Task Board & DevSecOps Intelligence Engine
### Comprehensive Project Report Documentation

> **Project Title:** DevBoard — An AI-Powered DevOps Task Board & DevSecOps Intelligence Engine  
> **Presented By:** Manya • Rohit • Neeraz  
> **Technology Stack:** React 18 (Vite, Tailwind CSS, TanStack Query) • Go (Gin REST API) • PostgreSQL 16 • Docker & Kubernetes • GitHub Actions DevSecOps (11 Jobs) • Hybrid AI SRE Engine  
> **Source Repository:** [https://github.com/Manya1810/devboard](https://github.com/Manya1810/devboard)

---

## Table of Contents

1. [Chapter 1: Introduction, Problem Motivation & Objectives](#chapter-1-introduction-problem-motivation--objectives)
2. [Chapter 2: Literature Review & Academic Benchmark](#chapter-2-literature-review--academic-benchmark)
3. [Chapter 3: System Requirements & Technology Stack](#chapter-3-system-requirements--technology-stack)
4. [Chapter 4: System Architecture & Detailed Methodology](#chapter-4-system-architecture--detailed-methodology)
5. [Chapter 5: Database Design & REST API Specification](#chapter-5-database-design--rest-api-specification)
6. [Chapter 6: Core Functional Modules](#chapter-6-core-functional-modules)
7. [Chapter 7: Use Cases & Operational Scenarios](#chapter-7-use-cases--operational-scenarios)
8. [Chapter 8: Testing, Verification & DevSecOps Security Assurance](#chapter-8-testing-verification--devsecops-security-assurance)
9. [Chapter 9: Kubernetes Orchestration & RBAC Governance](#chapter-9-kubernetes-orchestration--rbac-governance)
10. [Chapter 10: Deployment & Operations Guide](#chapter-10-deployment--operations-guide)
11. [Chapter 11: Limitations & Future Goals](#chapter-11-limitations--future-goals)
12. [Chapter 12: Conclusion & Complete File Structure](#chapter-12-conclusion--complete-file-structure)

---

## Chapter 1: Introduction, Problem Motivation & Objectives

### 1.1 Abstract & Overview
Modern software delivery teams rely on fragmented tooling across project planning (issue trackers/Kanban boards), source control, continuous integration/deployment (CI/CD), application security testing (SAST/DAST/container scanning), cloud orchestration (Docker & Kubernetes), and production incident triage (log inspection). This tool sprawl slows down release velocity and creates high Mean Time to Resolution (MTTR) when builds or pods fail.

**DevBoard** is an end-to-end, containerized **AI-Powered DevOps Task Board & DevSecOps Intelligence Engine**. It unifies:
- **Multi-Project Agile Task Management** backed by PostgreSQL 16.
- **Automated 11-Job DevSecOps CI/CD Pipelines** on GitHub Actions with multi-repository auto-provisioning.
- **A Hybrid AI SRE Copilot** (Google Gemini 1.5 Flash + deterministic offline SRE diagnostic engine) that transforms raw crash logs into root-cause diagnoses, executable CLI remediation steps, Infrastructure-as-Code (IaC) configs, and 1-click Kanban tasks.
- **Real-Time Sprint Telemetry & Testing Observability** powered by a Go + Gin REST API and React 18 SPA.
- **Production-Ready Kubernetes & RBAC Manifests** for scalable, fault-tolerant cluster deployment.

### 1.2 Problem Statement ("Why DevBoard?")
Traditional software development workflows suffer from three major operational pain points:
1. **Tasks Are Scattered:** Work frequently lives across chat threads, personal notes, and disconnected trackers, leaving engineering teams and managers without real-time visibility into blocked deliverables.
2. **Failures Are Confusing:** When a Kubernetes pod enters `CrashLoopBackOff` (`OOMKilled` Exit 137) or a CI pipeline fails, engineers waste hours reading raw logs line by line before identifying the underlying fault.
3. **Releases Are Risky:** Manual builds, inconsistent developer environments ("works on my machine"), and late-stage security scanning create unexpected release-day outages and vulnerabilities.

**Core Solution:** DevBoard places **tasks, the automated CI/CD pipeline, live analytics, and an AI DevOps SRE helper in one unified workspace**.

### 1.3 Project Objectives
1. Provide a clean, responsive multi-project Kanban workspace supporting manual due dates, time estimates, priority tracking, and weekly deadline notifications.
2. Enforce automated shift-left DevSecOps verification on every push (`main`/`master`) through 11 CI/CD checks covering linting, unit tests, secrets, dependencies, SAST, container CVEs, image builds, deployment checks, and DAST.
3. Build a fault-tolerant Hybrid AI Engine that diagnoses system/pipeline logs, generates Kubernetes/Docker/CI configurations, audits sprint bottlenecks with risk scores (`0–100`), and converts failures into trackable board tasks.
4. Expose live Go runtime vitals, PostgreSQL connection pool health, 7-day task velocity charts, and CI test execution visualizations.
5. Package the entire 3-tier system using minimal non-root Docker images (`dhi.io`) and declarative Kubernetes manifests (`StatefulSet`, `HPA`, `RBAC`).

### 1.4 Before DevOps vs. After DevOps (Impact Comparison)

| Dimension | Before DevOps / Traditional Flow | After DevBoard (AI + DevSecOps) |
|---|---|---|
| **Build Process** | Manual builds; "works on my machine" environment drift | Every `git push` is built and tested automatically in clean CI runners |
| **Security Auditing** | Bugs, leaked keys, and CVEs discovered late near release day | Secrets (`Gitleaks`), dependencies (`govulncheck`, `npm audit`), SAST (`SonarQube`), and container CVEs (`Trivy`) caught immediately on commit |
| **Deployment** | Error-prone deployment steps typed manually | One-command local launch (`docker compose up -d --build`) and declarative Kubernetes manifests (`k8s/`) |
| **Incident Debugging** | Raw crash and pipeline logs read manually line by line | AI SRE Copilot immediately explains the failure, prints the CLI fix/YAML patch, and logs a Kanban task |
| **Project Visibility** | Progress gathered manually by asking team members | Live dashboard tracks all projects, blocked items, weekly deadlines, and sprint risk score (`0–100`) |

### 1.5 Organizational & Delivery Benefits ("Delivering on Time")
1. **Faster Fixes (Reduced MTTR):** Less time deciphering raw logs; AI points directly to the root cause and fix command.
2. **Fewer Release Surprises:** Security vulnerabilities, broken tests, and lint regressions are blocked inside the CI/CD pipeline rather than discovered in production.
3. **Clear Executive Visibility:** Managers immediately spot blocked tasks, high WIP concurrency, upcoming weekly deadlines, and risk scores before schedules slip.
4. **Repeatable Releases:** Identical multi-stage container images built by CI ensure predictable behavior across local, staging, and Kubernetes clusters.

---

## Chapter 2: Literature Review & Academic Benchmark

DevBoard builds upon and extends six key academic and industry research studies in AIOps, LLM-based Root Cause Analysis, Software Engineering Agents, and Container Security:

| # | Research Paper | Authors & Venue | Organization | Existing Work Done | What DevBoard Implements | DevBoard Novelty & Contribution |
|---|---|---|---|---|---|---|
| 1 | **AIOpsLab** (`arXiv:2501.06706`) | Chen et al., *MLSys 2025* | Microsoft, UIUC, UC Berkeley, IISc | Framework deploying microservices, injecting faults, and benchmarking AI agents across 48 test problems. | AI Copilot reads failing build and Kubernetes pod logs and recommends cause + remediation. | Operates inside a **live DevSecOps pipeline**, not an isolated test bench; AI output converts directly into an actionable Kanban task. |
| 2 | **RCACopilot** (`arXiv:2305.15778`) | Chen et al., *EuroSys 2024* | Microsoft | On-call automation collecting diagnostic telemetry and using LLMs to predict cloud incident root causes inside Microsoft. | Copilot explains CI/CD, database, and Kubernetes failures in plain engineering language. | Explanation is **not the endpoint**: issues persist as tracked tasks with priority, status, and due dates until moved to `Done`. |
| 3 | **Recommending Root-Cause & Mitigation Steps using LLMs** (`arXiv:2301.03797`) | Ahmed et al., *ICSE 2023* | Microsoft | Large-scale empirical evaluation of GPT-3.x across 40,000+ real cloud incidents for root-cause and mitigation suggestions. | Hybrid Gemini / Offline Copilot suggests fixes and generates YAML/Docker configuration snippets from logs. | Moves from **advice to action**: writes runnable IaC snippets, creates board tasks, and audits overall board risk scores. |
| 4 | **HULA: Human-in-the-Loop Software Development Agents** (`arXiv:2411.12924`) | Takerngsaksiri et al., *ICSE-SEIP 2025* | Atlassian (Jira) & Monash Univ. | Planner/coder/reviewer LLM agents resolving 663 real Jira coding issues with human approval. | AI converts failure logs into structured tasks and continuously audits board health, delays, and bottlenecks. | While HULA targets feature coding tasks, **DevBoard targets DevOps operations**: CI/CD, container, security, and infrastructure failures. |
| 5 | **Vexed by VEX Tools: Consistency of Container Vulnerability Scanners** (`arXiv:2503.14388`) | Churakova, Ekstedt, Schmid, *2025* | KTH (tools by Aqua, Docker, Snyk, Anchore) | Evaluated scanners (Trivy, Grype, Docker Scout, Snyk) on identical images, exposing inconsistent and hard-to-read vulnerability reports. | Pipeline executes automated Trivy/Hadolint scans prior to container push and Kubernetes deployment. | Translates noisy scanner tables into plain-language summaries, remediation upgrades, and prioritized triage tasks on the board. |
| 6 | **Impact of AI on Developer Productivity: Evidence from GitHub Copilot** (`arXiv:2302.06590`) | Peng et al., *2023* | Microsoft Research & GitHub | Controlled study showing developers completed coding tasks **55.8% faster** with AI assistance. | AI assists with failure diagnostics, IaC config generation, and operational sprint planning. | Extends AI productivity gains from *code authoring* into **DevSecOps operations**, incident triage, and deployment governance. |

---

## Chapter 3: System Requirements & Technology Stack

### 3.1 System & Environment Requirements
- **Hardware (Minimum Local Development):** Dual-core CPU, 4 GB RAM (8 GB recommended for Docker Desktop + build caches), 10 GB free disk space.
- **Runtime Software:** Docker Engine / Docker Desktop + Docker Compose v2+, Git CLI.
- **Optional Tooling:** Go `1.22+`, Node.js `20+`, GNU `make`, PowerShell (`pwsh`) for multi-repo provisioner daemon, `kubectl` for Kubernetes cluster deployment, and optional `GEMINI_API_KEY` for cloud LLM inference.

### 3.2 Complete Software & DevSecOps Stack

| Tier / Domain | Component | Exact Version / Package | Responsibility |
|---|---|---|---|
| **Frontend SPA** | React & React DOM | `18.3.1` | Component-based reactive UI |
| **Routing** | `react-router-dom` | `6.26.2` | Client-side navigation (`/`, `/projects/:id`, `/analytics`, `/ai-copilot`, `/presentation`) |
| **Data & Caching** | `@tanstack/react-query` | `5.59.0` | Server cache invalidation, optimistic Kanban drag-and-drop updates, 3s polling |
| **UI & Styling** | Tailwind CSS + `@tabler/icons-react` | `3.4.13` / `3.17.0` | Responsive layout, dark/light theming, interactive SVG charts |
| **Gateway Server** | Vite Preview (`vite.preview.config.js`) | `5.4.11` (Docker) / `8.1.0` | Serves built bundle on `:4173` (host `:8080`) and proxies `/api/*` → `backend:8080` |
| **Backend API** | Go + Gin Web Framework | Go `1.22`/`1.23`, `gin-gonic/gin v1.10.0` | RESTful endpoints, SQL aggregation, AI SRE engine, runtime metrics |
| **SQL Driver** | `github.com/lib/pq` | `v1.10.9` | Native PostgreSQL connectivity and connection pool management |
| **Database** | PostgreSQL | `postgres:16-alpine` | Persistent relational storage (`projects`, `tasks`), triggers, constraints |
| **Containers** | Docker Hardened Images (`dhi.io`) | `dhi.io/golang:1-alpine`, `dhi.io/node:26` | Multi-stage non-root builds minimizing image CVEs |
| **Testing** | Vitest + Testing Library + `go test` | Vitest `4.1.9`, JSDOM `25.0.1` | 25 UI/interaction tests + 4 Go unit/HTTP endpoint tests |
| **CI/CD & Security** | GitHub Actions | 11 jobs in `devsecops.yml` | ESLint, `go fmt`/`vet`, Gitleaks v8, `govulncheck`, `npm audit`, Hadolint, Trivy, SonarQube, Docker Buildx, OWASP ZAP |

---

## Chapter 4: System Architecture & Detailed Methodology

### 4.1 End-to-End Architecture Flow

```mermaid
flowchart LR
    Dev["Developer (git push)"] --> GH["GitHub Repository"]
    GH --> CI["GitHub Actions DevSecOps (11 Jobs)"]
    subgraph CI_Stages["CI/CD Quality, Security & Delivery Gates"]
        Q["Code Quality: ESLint, go fmt, go vet"]
        T["Code Tests: Vitest & go test"]
        S["Secrets & Deps: Gitleaks, govulncheck, npm audit"]
        SQ["SAST Gate: SonarQube"]
        DS["Container Scan: Hadolint & Trivy"]
        DP["Docker Build & Push: Backend & Frontend"]
        CD["Deploy Verify & OWASP ZAP DAST"]
    end
    CI --> CI_Stages
    CI_Stages --> Docker["Containerized Stack (Compose / Kubernetes)"]
    subgraph Runtime["3-Tier Application & AI Runtime"]
        FE["React 18 SPA + Vite Proxy (:8080)"] -->|"/api/*"| BE["Go Gin API (:8081 -> :8080)"]
        BE --> DB["PostgreSQL 16 (:5432)"]
        BE --> AI["Hybrid AI Engine (Gemini 1.5 / Offline SRE)"]
    end
    Docker --> Runtime
```

### 4.2 Detailed 7-Phase Implementation Methodology

#### Phase 1: Relational Database Modeling & Integrity Enforcement
- Modeled a lean, high-integrity schema in [init/postgres/01_schema.sql](init/postgres/01_schema.sql) containing `projects` and `tasks`.
- Enforced domain validity at the database level via `CHECK` constraints (`status IN ('todo','in_progress','blocked','done')`, `priority IN ('low','medium','high')`) and cascading cleanup (`ON DELETE CASCADE`) when projects are deleted.
- Added B-tree indexes (`idx_tasks_project_id`, `idx_tasks_status`) and a PL/pgSQL `BEFORE UPDATE` trigger (`touch_updated_at()`) to keep `updated_at` accurate on every status drag or edit.
- Created idempotent seed scripts in [init/postgres/02_seed.sql](init/postgres/02_seed.sql) so fresh deployments start with project #1 (`DevBoard`) populated with 21 real engineering tasks across all 4 lifecycle stages.

#### Phase 2: Backend Microservice, Aggregation & Runtime Telemetry
- Engineered [backend/main.go](backend/main.go) using Go and Gin, incorporating a 30-attempt database readiness retry loop (`2s` interval) for safe container startup ordering.
- Prevented SQL injection (CWE-89) by using positional parameters (`$1`, `$2`, ...) on all queries and whitelisting mutable fields (`title`, `description`, `status`, `priority`) on `PATCH /tasks/:id`.
- Added cross-project SQL aggregation in `listProjects()` (`LEFT JOIN tasks ... GROUP BY p.id`) so `/projects` calculates `total_tasks`, `done_tasks`, `in_progress_tasks`, `blocked_tasks`, `todo_tasks`, and `completion_pct` server-side.
- Implemented [backend/analytics.go](backend/analytics.go) (`GET /analytics/metrics`) to compute 7-day rolling velocity points (`AnalyticsVelocityPoint`) and read live Go `runtime.MemStats` / `runtime.NumGoroutine()` plus `db.Stats()` connection pool counters.

#### Phase 3: Multi-Project Frontend SPA & User Workflows
- Built the UI in React 18 using feature-grouped components (`DashboardPage`, `ProjectPage`, `AnalyticsPage`, `AiCopilotPage`, `PresentationPage`).
- Wired `TanStack React Query` (`useTasks.js`, `useAnalytics.js`, `useAi.js`) with optimistic UI state updates during drag-and-drop transitions across Kanban columns.
- Built the multi-project Dashboard (`DashboardPage.jsx`) with filter pills (`All Projects` or individual projects), a dedicated grid showing GitHub links and status counters per project, and a consolidated recent tasks stream.
- Added manual task entry (`TaskCreateModal.jsx`) with calendar due-date picker and manual time estimate input, expandable inspection/edit/delete modal (`TaskDetailsModal.jsx`), `Ctrl+K` command search (`CommandBar.jsx`), and weekly deadline filtering (`NotificationsModal.jsx`).

#### Phase 4: Hybrid Dual-Mode AI DevOps Intelligence Engine
Designed [backend/ai.go](backend/ai.go) so AI capabilities work both online (with Google Gemini) and offline (deterministic SRE rule engine):
1. **Cloud LLM Integration:** If `GEMINI_API_KEY` is configured, `callGeminiLogAnalysis()` prompts `gemini-1.5-flash` with a strict JSON schema contract (`root_cause`, `severity`, `category`, `affected_component`, `suggested_fix`, `remediation_command`, `code_patch`, `suggested_task`).
2. **Offline SRE Fallback Engine:** If `GEMINI_API_KEY` is absent or unreachable (10s timeout), `performOfflineDevOpsAnalysis()` automatically executes deterministic diagnostics across 7 critical DevOps failure signatures (Kubernetes OOMKilled Exit 137, SonarQube CWE-89, PostgreSQL Pool Exhaustion, Docker/npm `ERESOLVE`, OWASP ZAP missing headers, Trivy CVEs, Gitleaks leaked keys).
3. **IaC Generator, Board Risk Audit & Viva Chat:**
   - `handleAIGenerateTask`: Generates Kubernetes `ServiceMonitor`, TLS `Ingress`, Trivy workflow YAML, `pg_dump` backup Bash scripts, or Kubernetes batch `Job` manifests, with optional `auto_create: true` DB persistence.
   - `handleAIBoardSummary`: Scores board risk (`10` = `EXCELLENT`, `25` = `STABLE`, `45` = `AT_RISK`, `85` = `CRITICAL`) based on blocked items and WIP concurrency (`inProgress >= 3`).
   - `handleAIChat`: Answers interactive DevSecOps, SAST/DAST, Kubernetes, and Docker Compose architecture questions.

#### Phase 5: Hardened Multi-Stage Containerization
- Used **Docker Hardened Images (`dhi.io`)** in both `backend/Dockerfile` (`dhi.io/golang:1-alpine` with `CGO_ENABLED=0` static compilation and `USER nonroot`) and `frontend/Dockerfile` (`dhi.io/node:26-dev` builder → `dhi.io/node:26` runtime).
- Configured `frontend/vite.preview.config.js` as an internal reverse-proxy forwarding `/api/*` requests over the Docker Compose bridge network to `http://backend:8080`.

#### Phase 6: 11-Job DevSecOps CI/CD Pipeline & Multi-Repo Provisioning
- Structured `.github/workflows/devsecops.yml` as a reusable pipeline orchestrator triggered on `push` (`main`, `master`) and `workflow_dispatch`.
- Enforced gate dependencies: `docker-push` requires all 6 CI jobs (`code-quality`, `secret-scanning`, `dependency-checks`, `docker-checks`, `sonar-qube`, `code-tests`) to pass; `deploy` requires `docker-push`; `dast-scan` requires `deploy`.
- Built `scripts/auto-pipeline-provisioner.ps1` (`-Watch` mode) to poll the backend `/projects` API, inspect connected GitHub URLs, and automatically commit/push the 11-stage `.github/workflows/devsecops.yml` pipeline to external repositories (`JavaDocAI`, `skinsense-ai`, `WildBot`).

#### Phase 7: Kubernetes Cluster Orchestration & Least-Privilege RBAC
- Authored 15 manifests in `k8s/` under a dedicated `devboard` namespace, separating DB storage (`StatefulSet` + `PGDATA`), configuration (`ConfigMap`/`Secret`), health probes (`livenessProbe`/`readinessProbe`), elastic frontend scaling (`HorizontalPodAutoscaler` `v2`), and RBAC permissions (`devboard-admin-role` vs `devboard-intern-role`).

### 4.3 Task Lifecycle Workflow
Every task inside DevBoard progresses through four states using four core operations:
- **Stages:** `To do` ➔ `In progress` ➔ `Blocked` ➔ `Done`
- **Operations:**
  1. **Create:** Add tasks manually with due date & estimate, or create with 1 click from an AI failure log diagnosis.
  2. **Update:** Drag cards across Kanban columns or edit priority/status inside the details modal (`PATCH /tasks/:id`).
  3. **Store:** Persisted safely in PostgreSQL 16 with automatic `updated_at` trigger tracking.
  4. **Audit:** AI Board Health engine evaluates completion velocity, bottlenecks, and assigns a quantitative risk score (`0–100`).

---

## Chapter 5: Database Design & REST API Specification

### 5.1 Entity-Relationship Diagram

```mermaid
erDiagram
    PROJECTS ||--o{ TASKS : "contains (ON DELETE CASCADE)"
    PROJECTS {
        serial id PK
        varchar name
        text description
        integer owner_id
        timestamptz created_at
    }
    TASKS {
        serial id PK
        varchar title
        text description
        integer project_id FK
        integer assignee_id
        varchar status "todo | in_progress | blocked | done"
        varchar priority "low | medium | high"
        date due_date
        timestamptz created_at
        timestamptz updated_at "auto-trigger"
    }
```

### 5.2 REST API Endpoints Reference

| Method | Backend Route | Frontend Proxy Route | Request Payload / Query | Response Summary |
|---|---|---|---|---|
| `GET` | `/health` | `/api/health` | — | `{"status":"ok","service":"backend"}` |
| `GET` | `/projects` | `/api/projects` | — | List of projects with `total_tasks`, `done_tasks`, `in_progress_tasks`, `blocked_tasks`, `todo_tasks`, `completion_pct` |
| `POST` | `/projects` | `/api/projects` | `{ name, description, owner_id?, auto_detect? }` | Created `Project` (`201 Created`) |
| `DELETE` | `/projects/:id` | `/api/projects/:id` | `:id` path parameter | Deletes project & cascades tasks (`200 OK`) |
| `POST` | `/projects/:id/auto-detect` | `/api/projects/:id/auto-detect` | `:id` path parameter | Non-duplicate codebase task scan count |
| `GET` | `/tasks` | `/api/tasks` | `?project_id=<id\|all>` | `{ tasks: [...], source: "database" }` |
| `POST` | `/tasks` | `/api/tasks` | `{ title, description, project_id, status, priority, due_date? }` | Created `Task` (`201 Created`) |
| `PATCH` | `/tasks/:id` | `/api/tasks/:id` | `{ title?, description?, status?, priority? }` | Updated `Task` (`200 OK`) |
| `DELETE` | `/tasks/:id` | `/api/tasks/:id` | `:id` path parameter | `{ status: "deleted", id }` (`200 OK`) |
| `GET` | `/search` | `/api/search` | `?project_id=<id>&q=<text>` | Case-insensitive `ILIKE` matching tasks |
| `GET` | `/analytics/metrics` | `/api/analytics/metrics` | `?project_id=<id\|all>` | Completion rate, status/priority breakdowns, 7-day trend, Go/DB vitals |
| `POST` | `/ai/analyze-log` | `/api/ai/analyze-log` | `{ log, service? }` | Structured RCA, severity, CLI command, code patch & `suggested_task` |
| `POST` | `/ai/generate-task` | `/api/ai/generate-task` | `{ prompt, project_id, auto_create? }` | IaC YAML/Bash snippet + optional created task |
| `GET` | `/ai/board-summary` | `/api/ai/board-summary` | `?project_id=<id>` | Health status, `risk_score`, bottlenecks & recommendations |
| `POST` | `/ai/chat` | `/api/ai/chat` | `{ message }` | Markdown DevOps / architecture / viva response |

---

## Chapter 6: Core Functional Modules

1. **Multi-Project Workspace Dashboard (`DashboardPage.jsx`)**
   - Filter switcher pills (`All Projects` + per-project completion chips).
   - Hero Velocity strip and `In progress`, `Blocked`, `To do` stat counters adapting dynamically to the selected filter.
   - **All Connected Projects & Repositories** grid displaying each project's GitHub URL badge, progress bar, 4-column status counters, and direct **Open Board** button.
   - AI SRE Telemetry executive summary card and multi-project Recent Tasks feed.
2. **Kanban Board, Manual Tasks & Pipeline Card (`ProjectPage.jsx`, `PipelineStatusCard.jsx`)**
   - Drag-and-drop 4-column Kanban board plus filterable List view (`localStorage` view persistence).
   - Manual task creation modal (`TaskCreateModal.jsx`) with calendar due-date input and time estimate string.
   - Expandable `TaskDetailsModal.jsx` to inspect full context, update stage/priority, or delete tasks.
   - Embedded `PipelineStatusCard` displaying all 11 DevSecOps checks, test execution bar graphs, GitHub Actions deep-links, and external repository onboarding commands.
3. **Weekly Deadline Notification Engine (`NotificationsModal.jsx`)**
   - Scans active (non-done) tasks across all projects and alerts **only** on tasks due within the current 7-day window (`diffDays` between `-1` and `7`), rendering `Due today` or `N days left` countdown badges.
4. **AI DevOps Copilot (`AiCopilotPage.jsx`)**
   - 4 dedicated tabs: **Log RCA & Fix** (7 interactive presets + custom input + 1-click board task creation), **DevOps Generator** (4 IaC preset prompts + custom prompt), **Board Health Audit**, and **DevOps Chat / Viva**.
5. **Live Data Analytics & Testing Graphs (`AnalyticsPage.jsx`)**
   - Live 3-second polling stream toggle (`Pause Stream` / `Go Live`) and JSON export.
   - 7-day SVG Velocity & Task Trend area chart, interactive Status Distribution SVG donut chart, Automated Test Execution & Quality Graphs (`100%` pass rate, `86.4%` coverage breakdown, `47s` CI runtime, `Grade A` audit), and live Go/PostgreSQL runtime vitals.
6. **Workspace Settings & Multi-Repo Auto-Provisioner (`SettingsModal.jsx`, `scripts/auto-pipeline-provisioner.ps1`)**
   - Paste any GitHub repository URL to register a new project in PostgreSQL and attach dynamic sidebar links; background daemon automatically provisions `.github/workflows/devsecops.yml` to connected repositories.
7. **Built-In Presentation Deck & Keyboard Shortcuts (`PresentationPage.jsx`, `presentation.html`, `CommandBar.jsx`, `ShortcutsModal.jsx`)**
   - 11-slide interactive presentation deck inside the app, plus `Ctrl+K` quick command search and `?` keyboard shortcut reference.

---

## Chapter 7: Use Cases & Operational Scenarios

| ID | Use Case Name | Primary Actor | Trigger & Flow | Expected Outcome |
|---|---|---|---|---|
| **UC-1** | **AI Root Cause Analysis & Task Creation** | SRE / Developer | Pod restarts with `OOMKilled Exit 137`. User pastes kubelet log into `/ai-copilot` and clicks Analyze. | AI identifies `128Mi` cgroup exhaustion (`CRITICAL`), outputs `512Mi` YAML limit patch + `kubectl` command, and saves a `high` priority Kanban task in 1 click. |
| **UC-2** | **Automated DevSecOps Release Gate** | Developer | Developer pushes a commit containing failing tests, lint errors, hardcoded secrets, or vulnerable code. | GitHub Actions runs `code-quality`, `code-tests`, `secret-scanning`, and `sonar-qube`, halting `docker-push` and `deploy` before unsafe images ship. |
| **UC-3** | **Multi-Repo Onboarding & Pipeline Provisioning** | Project Lead | User enters a GitHub URL (e.g., `https://github.com/Manya1810/skinsense-ai`) in Workspace Settings. | Project is saved in PostgreSQL, rendered on the Dashboard & Sidebar, and `auto-pipeline-provisioner.ps1` pushes the 11-stage CI/CD workflow to GitHub. |
| **UC-4** | **Weekly Deadline Alert Monitoring** | Team Member | Tasks across multiple projects have varied due dates; user opens **Notifications**. | Drawer filters across all projects and lists only incomplete tasks due within the next 7 days with clear urgency countdowns. |
| **UC-5** | **Live Telemetry & Bottleneck Auditing** | DevOps Lead | Team experiences sprint slowdown. User inspects `/analytics` and Board Audit. | Analytics visualizes 7-day velocity, blocked count, and Go memory/DB pool metrics; AI Audit elevates risk score (`AT_RISK` / `CRITICAL`) and lists exact blockers. |
| **UC-6** | **Least-Privilege Kubernetes Governance** | Cluster Admin | Intern requires visibility into pods/services in the `devboard` namespace without cluster-wide permissions. | `intern-role-binding.yml` binds `ServiceAccount` `devboard-intern` solely to `devboard-intern-role`, isolating permissions from `devboard-admin-role`. |

---

## Chapter 8: Testing, Verification & DevSecOps Security Assurance

### 8.1 Automated Unit & Integration Test Suites

| Test Target | Command | Verified Test Cases | Outcome |
|---|---|---|---|
| **Backend (Go)** | `go test -v ./...` (`backend/main_test.go`) | 4 tests: `TestEnvReturnsFallbackWhenUnset`, `TestEnvReturnsValueWhenSet`, `TestJoinUtility`, `TestHealthCheckEndpoint` (Gin HTTP `/health` integration check) | **4/4 Passed (100%)** |
| **Frontend (React)** | `npm run test` (`vitest run`) | 25 tests across 4 files:<br>• `Badge.test.jsx` (8 status/priority tests)<br>• `TaskCard.test.jsx` (3 render, avatar & null-date tests)<br>• `Button.test.jsx` (7 variants, click & disabled tests)<br>• `KanbanBoard.test.jsx` (7 column bucketing, empty hints, drag-and-drop `PATCH`, optimistic UI cache tests) | **25/25 Passed (100%)** |

### 8.2 End-to-End 11-Job DevSecOps CI/CD Pipeline (`.github/workflows/devsecops.yml`)

The master orchestrator calls 9 reusable workflow files, expanding to **11 jobs** via 2-target `['backend', 'frontend']` matrix builds:

| # | Workflow File | Job / Matrix Target | Tools & Scanners | Gate Objective |
|---|---|---|---|---|
| 1 | `code-quality.yml` | `sast` | ESLint, `go fmt ./...`, `go vet ./...` | Static code linting and Go vet safety |
| 2 | `secret-scanning.yml` | `scan-secrets` | Gitleaks v8 (`fetch-depth: 0`) | Prevent leaked API keys & credentials in Git history |
| 3 | `dependency-scan.yml` | `dependency-scan` | `govulncheck@v1.1.4`, `npm audit` | Audit Go & Node dependencies + upload scan report artifacts |
| 4 | `docker-scans.yml` | `docker-file-lint-and-scan (backend)` | Hadolint v3.1.0 + Trivy (`CRITICAL,HIGH`) | Lint backend Dockerfile & scan backend image CVEs |
| 5 | `docker-scans.yml` | `docker-file-lint-and-scan (frontend)` | Hadolint v3.1.0 + Trivy (`CRITICAL,HIGH`) | Lint frontend Dockerfile & scan frontend image CVEs |
| 6 | `sonar-scan.yml` | `sonar-scanner` | `SonarSource/sonarqube-scan-action@v4.2.1` | SonarQube SAST quality gate (`sonar.sources=backend,frontend`) |
| 7 | `code-tests.yml` | `test` | `vitest run` + `go test -v ./...` | Execute all 29 frontend + backend automated tests |
| 8 | `docker-push.yml` | `frontend (backend matrix)` | `docker/login-action@v3`, `build-push-action@v6` | Build & tag backend container image (gated on jobs 1–7) |
| 9 | `docker-push.yml` | `frontend (frontend matrix)` | `docker/login-action@v3`, `build-push-action@v6` | Build & tag frontend container image (gated on jobs 1–7) |
| 10 | `deploy.yml` | `deploy` | `docker compose config` & `.env` verification | Validate CD compose manifest wiring (gated on jobs 8–9) |
| 11 | `dast.yml` | `scan` | OWASP ZAP Baseline (`zaproxy/action-baseline@v0.14.0`) | Dynamic penetration scan on deployed HTTP surface (gated on job 10) |

### 8.3 AI Scenario-Based Validation
All 7 built-in diagnostic signatures in `backend/ai.go` were validated against realistic production/CI failure logs, confirming accurate root-cause identification, severity scoring, runnable remediation commands, code patches, and HTTP `200 OK` JSON responses.

---

## Chapter 9: Kubernetes Orchestration & RBAC Governance

DevBoard's `k8s/` folder defines a production-ready deployment topology inside the **`devboard`** namespace:

| Manifest File | Kubernetes Kind | Configuration Details |
|---|---|---|
| `namespace.yml` | `Namespace` | Creates logical isolation boundary `devboard` |
| `configMap.yml` | `ConfigMap` | Injects `POSTGRES_USER: devboard` |
| `secrets.yml` | `Secret` | Stores `POSTGRES_PASSWORD` & `POSTGRES_DB` securely |
| `postgres-init.yml` | `ConfigMap` | Embeds `01_schema.sql` and `02_seed.sql` for automatic schema bootstrap |
| `postgres-statefulset.yml` | `StatefulSet` | `postgres:16-alpine` with `PGDATA=/var/lib/postgresql/data/pgdata` (avoids block volume `lost+found` conflict) and `pg_isready` readiness probe |
| `postgres-service.yml` | `Service` | Headless service (`clusterIP: None`) resolving `postgres:5432` |
| `backend-deployment.yml` | `Deployment` | Runs `trainwithshubham/devboard-backend:latest` on port `8080` with `livenessProbe` (`GET /health`, `initialDelaySeconds: 15`, `periodSeconds: 10`) |
| `backend-service.yml` | `Service` | Internal ClusterIP service routing cluster traffic to backend port `8080` |
| `frontend-deployment.yml` | `Deployment` | Runs `trainwithshubham/devboard-frontend:latest` on port `4173` with CPU (`10m`–`250m`) and Memory (`64Mi`–`128Mi`) bounds |
| `frontend-service.yml` | `Service` (`NodePort`) | Exposes UI externally on `nodePort: 30080` → pod `4173` |
| `frontend-hpa.yml` | `HorizontalPodAutoscaler` (`v2`) | Scales `devboard-frontend-deployment` from `1` to `5` replicas when CPU exceeds `10%` |
| `service-account.yml`, `admin-role.yml`, `intern-role.yml`, `intern-role-binding.yml` | `ServiceAccount`, `Role`, `RoleBinding` | Least-privilege RBAC segregating full admin (`devboard-admin-role`) from scoped intern access (`devboard-intern-role`) |

---

## Chapter 10: Deployment & Operations Guide

### 10.1 Quick Start with Docker Compose

```bash
# 1. Clone repository and enter directory
git clone https://github.com/Manya1810/devboard.git
cd devboard

# 2. Create .env from template
cp .env.example .env      # Or run: make setup

# 3. Build and start PostgreSQL 16, Go Backend, and React Frontend
docker compose up -d --build

# 4. Verify running containers & smoke-test endpoints
docker compose ps
make smoke
```

### 10.2 Application Access Endpoints

| Service / Route | Local URL | Description |
|---|---|---|
| **Multi-Project Dashboard** | `http://localhost:8080/` | Workspace velocity, project switcher pills, all connected project cards |
| **Project Kanban & CI/CD** | `http://localhost:8080/projects/1` | 4-stage Kanban board, 11-job CI/CD status card, manual task modal |
| **Data Analytics & Vitals** | `http://localhost:8080/analytics` | Live 3s telemetry stream, testing graphs, velocity & Go/DB vitals |
| **AI DevOps Copilot** | `http://localhost:8080/ai-copilot` | Log RCA engine, IaC generator, board risk audit, DevOps chat |
| **Project Presentation** | `http://localhost:8080/presentation` | Interactive 11-slide Final Year Project presentation deck |
| **Backend REST API** | `http://localhost:8081/health` | Direct Go Gin API & health endpoint |
| **PostgreSQL 16** | `localhost:5432` | Relational database (`devboard` / `devboard`) |

### 10.3 Kubernetes Deployment Sequence

```bash
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/configMap.yml -f k8s/secrets.yml -f k8s/postgres-init.yml
kubectl apply -f k8s/postgres-statefulset.yml -f k8s/postgres-service.yml
kubectl apply -f k8s/backend-deployment.yml -f k8s/backend-service.yml
kubectl apply -f k8s/frontend-deployment.yml -f k8s/frontend-service.yml -f k8s/frontend-hpa.yml
kubectl apply -f k8s/service-account.yml -f k8s/admin-role.yml -f k8s/intern-role.yml -f k8s/intern-role-binding.yml
```

### 10.4 Stopping & Cleanup

```bash
docker compose down      # Stops containers while preserving pgdata database volume
docker compose down -v   # Wipes database volume for clean re-seed (make reset)
```

---

## Chapter 11: Limitations & Future Goals

### 11.1 Current Scope & Limitations
1. **Single-Workspace Access Model:** Authentication/JWT user sessions are intentionally omitted in this release (`owner_id` and `assignee_id` act as lightweight numeric identifiers).
2. **Deterministic Fallback Coverage:** When `GEMINI_API_KEY` is omitted, offline RCA relies on curated DevOps signature patterns rather than open-ended natural language reasoning.
3. **Host-Side Auto-Provisioner:** Multi-repo CI/CD workflow pushing via `scripts/auto-pipeline-provisioner.ps1` runs as a host background script using local Git credentials rather than a GitHub App webhook service.

### 11.2 Future Goals & Roadmap
1. **Integrate Docker Scout:** Adopt Docker Scout for deeper container image vulnerability analysis, Software Bill of Materials (SBOM) generation, actionable base-image upgrade policies, and continuous registry monitoring.
2. **Integration of Docker Model Runner:** Deploy local open-weight LLMs via Docker Model Runner so generative log RCA, IaC synthesis, and DevOps chat run 100% locally without external cloud API dependencies such as Gemini.
3. **AI-Based Predictive DevOps:** Apply anomaly detection and predictive ML over historical CI/CD failure traces, code coverage trends, and Go/PostgreSQL runtime metrics to forecast production incidents before deployment.
4. **Live Prometheus & Grafana Integration:** Export native Prometheus `/metrics` endpoints from the Go backend using `ServiceMonitor` rules for real-time cluster alerting.
5. **Enterprise OAuth2 / RBAC & GitHub Webhooks:** Add role-based workspace login and real-time webhook ingestion to stream live GitHub Actions job logs directly into the DevBoard UI.

---

## Chapter 12: Conclusion & Complete File Structure

### 12.1 Conclusion
**DevBoard** successfully bridges the gap between Agile project tracking and automated DevSecOps engineering. By combining a PostgreSQL-backed React + Go task platform, an 11-job security-gated GitHub Actions pipeline, Kubernetes orchestration with RBAC, live system telemetry, and a Hybrid AI SRE Copilot, DevBoard converts confusing operational failures into tracked, resolvable engineering actions—reducing release risk and improving on-time software delivery.

### 12.2 Repository Directory Map

```text
devboard-master/
├── .github/workflows/
│   ├── devsecops.yml              # 11-job CI/CD master pipeline orchestrator
│   ├── code-quality.yml           # ESLint + go fmt + go vet
│   ├── code-tests.yml             # Vitest (25 tests) + go test (4 tests)
│   ├── secret-scanning.yml        # Gitleaks v8 history secret scan
│   ├── dependency-scan.yml        # govulncheck + npm audit
│   ├── docker-scans.yml           # Hadolint + Trivy container CVE scan (BE & FE)
│   ├── sonar-scan.yml             # SonarQube SAST scanner
│   ├── docker-push.yml            # Docker Buildx multi-service builder (BE & FE)
│   ├── deploy.yml                 # CD Compose validation
│   ├── dast.yml                   # OWASP ZAP Baseline DAST scanner
│   └── matrix.yml                 # Standalone Go linter check
├── backend/
│   ├── main.go                    # Go Gin REST API, multi-project SQL stats & CRUD
│   ├── ai.go                      # Gemini + Offline AI RCA, IaC Generator, Audit & Chat
│   ├── analytics.go               # Velocity trends & live Go/DB runtime telemetry
│   ├── main_test.go               # Go backend unit & HTTP endpoint tests
│   └── Dockerfile                 # Multi-stage non-root dhi.io/golang build
├── frontend/
│   ├── src/pages/                 # DashboardPage, ProjectPage, AnalyticsPage, AiCopilotPage, PresentationPage
│   ├── src/components/            # KanbanBoard, TaskCard, PipelineStatusCard, Modals, UI
│   ├── src/hooks/                 # TanStack React Query hooks (useTasks, useAnalytics, useAi)
│   ├── vite.preview.config.js     # Production /api reverse proxy to backend:8080
│   └── Dockerfile                 # Multi-stage dhi.io/node minimal build
├── init/postgres/
│   ├── 01_schema.sql              # Tables, constraints, indexes, PL/pgSQL trigger
│   └── 02_seed.sql                # Seed data for DevBoard project
├── k8s/                           # 15 Kubernetes manifests (StatefulSet, HPA, RBAC, Services)
├── scripts/
│   └── auto-pipeline-provisioner.ps1  # Automated multi-repo CI/CD provisioner daemon
├── docker-compose.yml             # 3-tier local container stack
├── Makefile                       # setup, up, down, logs, ps, reset, smoke
├── presentation.html              # 11-slide Final Year Project presentation deck
├── sonar-project.properties       # SonarQube project settings
├── README.md                      # Quick-start & repository overview
└── PROJECT_REPORT.md              # Full academic project report documentation
```
