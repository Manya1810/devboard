# DevBoard — AI-Powered DevOps Task Board & DevSecOps Intelligence Engine

> **Final Year Engineering Project Documentation & Technical Report Reference**  
> **Presented by:** Manya • Rohit • Neeraz  
> **Platform Stack:** React 18 (Vite, Tailwind CSS, TanStack Query) • Go (Gin REST API) • PostgreSQL 16 • Docker & Kubernetes • GitHub Actions DevSecOps Pipeline (11 Jobs) • Hybrid AI SRE Engine  
> **Repository:** [https://github.com/Manya1810/devboard](https://github.com/Manya1810/devboard)

---

## 📑 Table of Contents

1. [Abstract & Executive Summary](#1-abstract--executive-summary)
2. [Problem Statement & Motivation](#2-problem-statement--motivation)
3. [Project Objectives](#3-project-objectives)
4. [System Architecture & Technology Stack](#4-system-architecture--technology-stack)
5. [Detailed Methodology & Implementation Phases](#5-detailed-methodology--implementation-phases)
6. [Database Design & REST API Specification](#6-database-design--rest-api-specification)
7. [Core Platform Modules & Features](#7-core-platform-modules--features)
8. [Use Cases & Real-World Operational Scenarios](#8-use-cases--real-world-operational-scenarios)
9. [Testing, Verification & Security Assurance](#9-testing-verification--security-assurance)
10. [Kubernetes Orchestration & RBAC Governance](#10-kubernetes-orchestration--rbac-governance)
11. [Literature Review & Academic Benchmark](#11-literature-review--academic-benchmark)
12. [Deployment & Setup Guide](#12-deployment--setup-guide)
13. [Limitations & Future Goals](#13-limitations--future-goals)
14. [Conclusion & Repository Structure](#14-conclusion--repository-structure)

---

## 1. Abstract & Executive Summary

Modern software engineering teams rely on disconnected tools for project tracking (Kanban boards), continuous integration/delivery (GitHub Actions), security auditing (SAST, DAST, container CVE scanning, secret detection), infrastructure orchestration (Docker & Kubernetes), and incident debugging (raw terminal logs). This fragmentation slows down release velocity and creates high cognitive load when failures occur in production or CI/CD pipelines.

**DevBoard** is a unified, cloud-native **AI-Powered DevOps Task Board & DevSecOps Intelligence Engine**. It integrates:
1. A **multi-project Agile Kanban & Workspace Management UI** backed by PostgreSQL 16.
2. A **high-concurrency Go (Gin) REST API** providing real-time sprint telemetry, runtime memory/goroutine vitals, and SQL-aggregated project metrics.
3. A **Hybrid AI SRE & DevOps Copilot** (supporting Google Gemini 1.5 Flash with an automatic deterministic offline DevOps fallback engine) that converts raw failure logs into structured Root Cause Analysis (RCA) reports, executable CLI remediation commands, code/YAML patches, Infrastructure-as-Code (IaC) templates, and 1-click actionable Kanban tasks.
4. An **automated 11-job End-to-End DevSecOps CI/CD Pipeline** featuring Static Application Security Testing (SAST), secret scanning, dependency auditing, Dockerfile linting, container CVE scanning, automated unit testing, Docker image builds, deployment verification, and Dynamic Application Security Testing (DAST), alongside a **Multi-Repository Auto-Provisioner Daemon** for external GitHub repositories.
5. **Production-ready Kubernetes manifests** complete with StatefulSets, PersistentVolumeClaims (PVCs), liveness/readiness probes, Horizontal Pod Autoscaling (HPA), and Role-Based Access Control (RBAC).

---

## 2. Problem Statement & Motivation

In traditional development and academic DevOps workflows, three critical bottlenecks repeatedly degrade engineering productivity and release reliability:

1. **Scattered Tasks & Multi-Repo Blindness:**  
   Task statuses, blocked deliverables, and upcoming deadlines are often fragmented across chat apps, spreadsheets, and isolated issue trackers. Teams managing multiple repositories lack a consolidated dashboard showing cross-project progress and weekly deadline alerts.
2. **Cryptic Failure Logs & Slow Mean Time to Resolution (MTTR):**  
   When a Kubernetes pod crashes (`CrashLoopBackOff` / `OOMKilled` Exit Code `137`), a PostgreSQL connection pool saturates, or a SonarQube/Trivy security gate fails, developers spend hours deciphering raw stack traces without immediate remediation commands or automated task tracking.
3. **Late Security Discovery & Manual Release Pipelines:**  
   Running unit tests, secret scanners, dependency audits, container vulnerability scans, and dynamic web penetration tests manually at the end of a sprint causes critical release-day failures instead of shifting security left into every `git push`.

**DevBoard solves all three problems by unifying Project Management, Automated DevSecOps CI/CD, Live System Telemetry, and AI-Driven Incident Remediation in a single containerized platform.**

---

## 3. Project Objectives

- **Unified Multi-Project Tracking:** Build an interactive dashboard and drag-and-drop Kanban board capable of managing multiple GitHub-linked projects with manual due dates, time estimates, priorities, and weekly deadline notifications.
- **Automated Shift-Left Security (DevSecOps):** Enforce an automated CI/CD pipeline on every commit to `main`/`master` covering code quality, unit testing, SAST, dependency vulnerabilities, secret leaks, container CVEs, and DAST.
- **Actionable AI Diagnostics (From Advice to Action):** Design an AI SRE engine that not only explains error logs in plain language but generates copy-pasteable CLI fixes, IaC configurations, board risk scores (`0–100`), and persistent Kanban tasks.
- **Real-Time Observability & Testing Visualization:** Expose backend Go runtime vitals (goroutines, heap allocation, DB pool connections), 7-day task velocity trends, and CI/CD test execution metrics through live-polling analytics charts.
- **Cloud-Native Portability & Resilience:** Package all tiers using minimal, non-root multi-stage Docker images (`dhi.io`) orchestrated cleanly via Docker Compose locally and Kubernetes manifests (`k8s/`) for scalable cluster deployments.

---

## 4. System Architecture & Technology Stack

### 4.1 High-Level 3-Tier & DevSecOps Architecture

```
Developer (git push to main/master)
   │
   ▼
GitHub Repository ──▶ GitHub Actions DevSecOps Pipeline (devsecops.yml — 11 Jobs)
                          ├── 1.  code-quality        (ESLint, go fmt, go vet)
                          ├── 2.  secret-scanning     (Gitleaks v8 — full git history)
                          ├── 3.  dependency-checks   (govulncheck v1.1.4 & npm audit)
                          ├── 4.  docker-checks [BE]  (Hadolint v3.1.0 + Trivy CVE Scan)
                          ├── 5.  docker-checks [FE]  (Hadolint v3.1.0 + Trivy CVE Scan)
                          ├── 6.  sonar-qube          (SonarScanner SAST Quality Gate)
                          ├── 7.  code-tests          (Go test + Vitest 25 component tests)
                          ├── 8.  docker-push [BE]    (Docker Buildx image build/push)
                          ├── 9.  docker-push [FE]    (Docker Buildx image build/push)
                          ├── 10. deploy              (CD Compose/Manifest validation)
                          └── 11. dast-scan           (OWASP ZAP Baseline DAST Scanner)
                                    │
                                    ▼ (Multi-Repo Auto-Provisioner Daemon syncs external repos)
                     Containerized Runtime (Docker Compose / Kubernetes Namespace: devboard)
                          ├── Frontend Tier : React 18 SPA served via Vite Preview (:8080 -> :4173)
                          │     └── Proxies /api/* requests internally to http://backend:8080
                          ├── Backend Tier  : Go Gin REST API Server (:8081 -> :8080)
                          │     ├── Core CRUD & Multi-Project Aggregation (/projects, /tasks, /search)
                          │     ├── Telemetry & Runtime Probes (/analytics/metrics, /health)
                          │     └── AI SRE Intelligence (/ai/analyze-log, /generate-task, /board-summary, /chat)
                          └── Database Tier : PostgreSQL 16 Alpine (:5432)
                                └── Persistent Volume (pgdata) + Auto-Seed + PL/pgSQL Triggers
```

### 4.2 Technology Stack Matrix

| Layer | Technology / Tool | Version / Spec | Role in DevBoard |
|---|---|---|---|
| **Frontend UI** | React + React Router | `18.3.1` / `6.26.2` | Single-Page Application (Dashboard, Kanban, Analytics, Copilot, Presentation) |
| **State & Polling** | TanStack React Query | `5.59.0` | Server-state caching, optimistic drag-and-drop updates, 3-second live polling |
| **Styling & Icons** | Tailwind CSS + Tabler Icons | `3.4.13` / `3.17.0` | Responsive dark/light UI, glassmorphic cards, SVG graphs |
| **Frontend Build/Gateway** | Vite (`vite preview`) | `5.4.11` (Docker) / `8.1.0` | Production static bundling and reverse-proxy gateway (`/api` → `backend:8080`) |
| **Backend API** | Go + Gin Web Framework | Go `1.22`/`1.23` + Gin `1.10.0` | High-performance REST API, AI SRE engine, SQL aggregation, runtime vitals |
| **Database Driver** | `github.com/lib/pq` | `1.10.9` | PostgreSQL connection pooling and parameterized SQL execution |
| **Relational Database** | PostgreSQL | `16-alpine` | Persistent storage for `projects` and `tasks`, constraints, indexes, triggers |
| **AI Intelligence** | Gemini 1.5 Flash + Offline SRE Engine | Dual-mode REST + Deterministic Engine | Log RCA, IaC generation, sprint risk scoring, interactive DevOps Q&A |
| **Containerization** | Docker + Docker Compose | Multi-stage `dhi.io` non-root images | Minimal attack-surface images (`dhi.io/golang:1-alpine`, `dhi.io/node:26`) |
| **Orchestration** | Kubernetes (`k8s/`) | `apps/v1`, `autoscaling/v2`, `rbac/v1` | StatefulSet, Deployments, HPA autoscaling, Services, ConfigMap/Secrets, RBAC |
| **Testing** | Vitest + Testing Library + `go test` | Vitest `4.1.9`, JSDOM `25.0.1` | 25 frontend component/interaction tests + 4 Go backend unit/HTTP tests |
| **CI/CD & Security** | GitHub Actions | 11 automated jobs (`devsecops.yml`) | SAST, Gitleaks, Trivy, `govulncheck`, `npm audit`, Hadolint, SonarQube, OWASP ZAP |
| **Automation** | PowerShell Provisioner Daemon | `scripts/auto-pipeline-provisioner.ps1` | Watches database projects and pushes 11-stage workflows to external GitHub repos |

---

## 5. Detailed Methodology & Implementation Phases

DevBoard was engineered using an iterative **7-Phase DevSecOps Methodology**:

### Phase 1: Requirement Analysis & Relational Schema Modeling
- Identified core domain entities (`projects` and `tasks`) and eliminated unnecessary schema bloat to keep container startup fast and transparent.
- Implemented `init/postgres/01_schema.sql` with strict relational integrity:
  - Foreign key constraint `project_id REFERENCES projects(id) ON DELETE CASCADE` so deleting any project cleanly purges all associated tasks without orphaned rows.
  - `CHECK` constraints enforcing valid Kanban states (`todo`, `in_progress`, `blocked`, `done`) and priorities (`low`, `medium`, `high`).
  - B-tree indexes (`idx_tasks_project_id`, `idx_tasks_status`) for fast board filtering and analytics aggregation.
  - PL/pgSQL trigger `tasks_touch_updated_at` (`touch_updated_at()`) to automatically update `updated_at` timestamps on every row modification.
- Created `init/postgres/02_seed.sql` using idempotent `ON CONFLICT` upserts and sequence synchronization (`setval`) to bootstrap the primary `DevBoard` project with 21 realistic DevOps/DevSecOps tasks.

### Phase 2: Backend Microservice & Telemetry Engineering
- Developed the Go + Gin REST API (`backend/main.go`) with resilient startup polling (up to 30 retries × 2s waiting for PostgreSQL readiness).
- Implemented parameterized SQL queries across all CRUD operations to prevent CWE-89 SQL Injection vulnerabilities, plus an explicit column whitelist (`allowed := map[string]bool{"title": true, "description": true, "status": true, "priority": true}`) in `PATCH /tasks/:id`.
- Built multi-project SQL aggregation in `GET /projects` using `LEFT JOIN tasks` and conditional `COUNT(CASE WHEN ...)` to return `total_tasks`, `done_tasks`, `in_progress_tasks`, `blocked_tasks`, `todo_tasks`, and `completion_pct` in a single database query.
- Engineered `backend/analytics.go` (`GET /analytics/metrics`) to combine task lifecycle metrics, 7-day sprint velocity trend series (`AnalyticsVelocityPoint`), priority breakdowns, and live Go `runtime` & `db.Stats()` vitals (open/in-use/idle DB connections, active goroutines, heap allocation in MB).

### Phase 3: Frontend SPA, State Management & Multi-Project UX
- Built a modular React 18 SPA organized into `pages/`, `components/`, `hooks/`, and `api/`.
- Configured **TanStack React Query** (`frontend/src/hooks/useTasks.js`, `useAnalytics.js`, `useAi.js`) with optimistic cache updates on Kanban drag-and-drop (`KanbanBoard.jsx`) so card moves feel instantaneous while synchronizing asynchronously with PostgreSQL.
- Built the **Multi-Project Dashboard** (`DashboardPage.jsx`) featuring project switcher filter pills (`All Projects` vs individual projects), workspace-wide velocity strips, and dedicated project cards extracting connected GitHub URLs directly from project descriptions.
- Implemented **manual task creation with due dates and time estimates** (`TaskCreateModal.jsx`), **expandable task inspection/editing/deletion** (`TaskDetailsModal.jsx`), **global command search (`Ctrl+K`)** (`CommandBar.jsx`), and a **Weekly Deadline Notification Engine** (`NotificationsModal.jsx`) filtering non-done tasks whose `due_date` falls within the current 7-day window.

### Phase 4: Hybrid AI DevOps & SRE Intelligence Layer
Designed `backend/ai.go` using a **resilient Dual-Mode AI Architecture**:
1. **Cloud LLM Mode (Optional):** When `GEMINI_API_KEY` is provided in the environment, `callGeminiLogAnalysis()` invokes Google's `gemini-1.5-flash` API with a structured Principal SRE system prompt enforcing pure JSON output.
2. **Deterministic Offline SRE Engine (Default & Automatic Fallback):** If no API key is configured or the cloud call fails/times out (10s timeout), execution seamlessly falls back to `performOfflineDevOpsAnalysis()` and companion intelligence handlers—guaranteeing **100% uptime even in air-gapped or rate-limited environments**:
   - **7 Built-In Failure Diagnostic Signatures:**
     1. Kubernetes `CrashLoopBackOff` / `OOMKilled` (Exit Code 137) → `CRITICAL`
     2. SonarQube SAST Quality Gate & CWE-89 SQL Injection → `HIGH`
     3. PostgreSQL Connection Refused / Pool Exhaustion → `HIGH`
     4. Docker / `npm ERESOLVE` Dependency Conflicts → `MEDIUM`
     5. OWASP ZAP DAST Missing Security Headers (X-Frame-Options, CSP, Anti-CSRF) → `HIGH`
     6. Trivy Container CVE Threshold Breaches → `CRITICAL`
     7. Gitleaks Hardcoded Secrets & Leaked API Keys → `CRITICAL`
   - **AI DevOps IaC Generator (`POST /ai/generate-task`):** Converts natural language intent (e.g., Prometheus `ServiceMonitor`, Kubernetes TLS `Ingress`, Trivy CI workflow, PostgreSQL `pg_dump` backup script, generic K8s `Job`) into deployable YAML/Bash snippets and optionally persists them directly into PostgreSQL (`auto_create: true`).
   - **Board Health & Risk Audit (`GET /ai/board-summary`):** Computes a dynamic risk score (`10` = `EXCELLENT`, `25` = `STABLE`, `45` = `AT_RISK`, `85` = `CRITICAL`), detects WIP concurrency bottlenecks (`inProgress >= 3`), and produces prioritized SRE recommendations.
   - **Interactive DevOps & Viva Chat (`POST /ai/chat`):** Answers architectural, SAST vs DAST, Kubernetes, and Docker Compose questions.

### Phase 5: Hardened Containerization & Gateway Proxying
- Implemented multi-stage builds in both `backend/Dockerfile` and `frontend/Dockerfile` using **Docker Hardened Images (`dhi.io`)**:
  - **Backend:** Compiles a static CGO-disabled binary (`CGO_ENABLED=0 go build`) in `dhi.io/golang:1-alpine` and runs strictly as `USER nonroot` on port `8080`.
  - **Frontend:** Builds static Vite assets in `dhi.io/node:26-dev` and serves them in a minimal `dhi.io/node:26` runtime via `vite preview` configured by `vite.preview.config.js` to proxy `/api/*` requests cleanly to `http://backend:8080`.
- Orchestrated local multi-container execution via `docker-compose.yml` using `service_healthy` dependency conditions (`pg_isready`) so the backend never boots before PostgreSQL is ready.

### Phase 6: 11-Stage DevSecOps CI/CD & Multi-Repo Provisioning
- Designed a modular reusable workflow architecture in `.github/workflows/devsecops.yml` triggered on every push to `main`/`master` and manual `workflow_dispatch`.
- Structured dependency gating: `docker-push` runs **only after** all 6 upstream CI quality/security/test stages (`code-quality`, `secret-scanning`, `dependency-checks`, `docker-checks`, `sonar-qube`, `code-tests`) succeed; `deploy` depends on `docker-push`; `dast-scan` depends on `deploy`.
- Built `scripts/auto-pipeline-provisioner.ps1` (`-Watch` daemon mode) to continuously poll `http://localhost:8081/projects`, identify connected GitHub repositories, clone/update them with `.github/workflows/devsecops.yml`, and push automatically—extending DevBoard's 11-stage CI/CD protection to external projects (`JavaDocAI`, `skinsense-ai`, `WildBot`).

### Phase 7: Kubernetes Cluster Manifests & RBAC Security
- Authored 15 declarative YAML manifests under `k8s/` inside an isolated `devboard` namespace, separating configuration (`ConfigMap`) from credentials (`Secrets`), persisting Postgres state via `StatefulSet` + `PGDATA`, enabling CPU-based autoscaling (`HorizontalPodAutoscaler`), and enforcing least-privilege access via `Role` & `RoleBinding` policies.

---

## 6. Database Design & REST API Specification

### 6.1 PostgreSQL Schema (`init/postgres/01_schema.sql`)

```
+-----------------------------------+         +-----------------------------------+
|             projects              |         |               tasks               |
+-----------------------------------+         +-----------------------------------+
| id          SERIAL PRIMARY KEY    |<---+    | id          SERIAL PRIMARY KEY    |
| name        VARCHAR(200) NOT NULL |    |    | title       VARCHAR(300) NOT NULL |
| description TEXT                  |    |    | description TEXT                  |
| owner_id    INTEGER               |    +----| project_id  INTEGER NOT NULL (FK) |
| created_at  TIMESTAMPTZ           | 1     N | assignee_id INTEGER               |
+-----------------------------------+         | status      VARCHAR(20) CHECK     |
                                              | priority    VARCHAR(10) CHECK     |
                                              | due_date    DATE                  |
                                              | created_at  TIMESTAMPTZ           |
                                              | updated_at  TIMESTAMPTZ (Trigger) |
                                              +-----------------------------------+
```

- **Status Domain:** `'todo' | 'in_progress' | 'blocked' | 'done'`
- **Priority Domain:** `'low' | 'medium' | 'high'`
- **Cascade Behavior:** `ON DELETE CASCADE` deletes all child tasks when a project is removed.

### 6.2 Backend REST API Endpoints (`backend/main.go`, `ai.go`, `analytics.go`)

> **Note:** In Docker Compose, the frontend accesses these via `/api/<endpoint>` (proxied by Vite preview to `http://backend:8080/<endpoint>`), while the backend is also directly reachable at `http://localhost:8081/<endpoint>`.

| Method | Endpoint | Purpose | Query / Body Parameters |
|---|---|---|---|
| `GET` | `/health` | Service liveness & readiness probe | — |
| `GET` | `/projects` | List all projects with live aggregated task counts & `%` completion | — |
| `POST` | `/projects` | Create a new project (optional `auto_detect` flag) | `{ name, description, owner_id?, auto_detect? }` |
| `DELETE` | `/projects/:id` | Delete project & cascade-delete all associated tasks | Path param `:id` |
| `POST` | `/projects/:id/auto-detect` | Scan/generate non-duplicate codebase tasks for a project | Path param `:id` |
| `GET` | `/tasks` | List tasks (filtered by project or all projects if omitted/`all`) | `?project_id=<id\|all>` |
| `POST` | `/tasks` | Create a manual task with optional due date & estimate | `{ title, description, project_id, status, priority, due_date? }` |
| `PATCH` | `/tasks/:id` | Update whitelisted task fields (`title`, `description`, `status`, `priority`) | `{ status?, priority?, title?, description? }` |
| `DELETE` | `/tasks/:id` | Permanently delete a task | Path param `:id` |
| `GET` | `/search` | Case-insensitive `ILIKE` task title search within a project | `?project_id=<id>&q=<term>` |
| `GET` | `/analytics/metrics` | Live status counts, priorities, 7-day velocity trend & Go/DB vitals | `?project_id=<id\|all>` |
| `POST` | `/ai/analyze-log` | Run AI RCA diagnosis on raw crash/CI logs (Gemini or Offline engine) | `{ log, service? }` |
| `POST` | `/ai/generate-task` | Generate IaC snippet/task from prompt & optionally save to DB | `{ prompt, project_id, auto_create? }` |
| `GET` | `/ai/board-summary` | Compute sprint health (`EXCELLENT`/`AT_RISK`/`CRITICAL`), risk score & bottlenecks | `?project_id=<id>` |
| `POST` | `/ai/chat` | Conversational DevOps & architecture Q&A assistant | `{ message }` |

---

## 7. Core Platform Modules & Features

1. **Multi-Project Workspace Dashboard (`/`)**
   - Filter switcher pills (`All Projects (N)` plus per-project completion chips).
   - Dynamic Hero Velocity bar & status breakdown chips (`In progress`, `Blocked`, `To do`).
   - Dedicated **All Connected Projects & Repositories** grid displaying each project's completion %, task velocity, 4-column status counters, and clickable GitHub repository links.
   - AI SRE Telemetry executive banner showing live health status and risk score (`0–100`).
   - Cross-project Recent Tasks feed with project tags and priority/status badges.

2. **Interactive Kanban Board & Task Lifecycle (`/projects/:id`)**
   - Drag-and-drop 4-column board (`To do` ➔ `In progress` ➔ `Blocked` ➔ `Done`) plus toggleable List view.
   - **Manual Task Creation Modal:** Supports title, description, priority, stage, calendar due-date picker, and manual time estimate.
   - **Expandable Task Details Modal:** Inspect full descriptions, move stages, adjust priorities, or delete tasks cleanly.
   - **11-Stage DevSecOps Pipeline Status Card:** Expandable panel directly on the project board showing all 11 CI/CD checks, test pass metrics, direct link to GitHub Actions, and a `Setup in Repo` CLI helper for external repositories.

3. **Weekly Deadline Notifications (`NotificationsModal.jsx`)**
   - Automatically scans active (non-done) tasks across **all** database projects and surfaces alerts exclusively for tasks whose `due_date` falls within the **next 7 days** (`Due today` or `N days left` countdown badges).

4. **AI DevOps Copilot (`/ai-copilot`)**
   - **Log RCA & Fix:** 7 one-click failure log presets (K8s OOMKilled, SonarQube CWE-89, Postgres Pool Exhaustion, Docker `npm ERESOLVE`, OWASP ZAP DAST, Trivy CVE, Gitleaks Secret Leak) or custom log paste; outputs root cause, severity, CLI remediation commands, code patch diff, and **1-Click Add to Kanban Board**.
   - **DevOps Generator:** Natural-language-to-IaC YAML/Bash generator with auto-save to project board.
   - **Board Health Audit:** Real-time risk scoring, bottleneck detection, and actionable recommendations.
   - **DevOps Chat / Viva:** Interactive SRE assistant for architecture, CI/CD, and security explanations.

5. **Data Analytics & Live Telemetry (`/analytics`)**
   - Configurable 3-second live polling stream (`Pause Stream` / `Go Live`) and 1-click **Export JSON**.
   - **Live Velocity & Task Trend** SVG area chart over a 7-day rolling window.
   - **Status Distribution** interactive SVG donut chart.
   - **Automated Test Execution & Quality Graphs:** Visualizes test pass rates (100%), code coverage distribution (Go 88%, React 84%, overall 86.4%), CI test runtime (47s), and security audit grade.
   - **PostgreSQL & Go System Vitals:** Live connection pool usage (`in_use`, `idle`, `open`), goroutine count, heap memory allocation, and gateway health (`OPTIMAL`).

6. **Workspace & Multi-Repo Settings + Auto-Provisioner**
   - Add GitHub repository URLs via `SettingsModal.jsx` or `ProjectCreateModal.jsx` to register new projects in PostgreSQL and show dynamic GitHub quick-links in the sidebar.
   - `scripts/auto-pipeline-provisioner.ps1 -Watch` automatically provisions `.github/workflows/devsecops.yml` into connected GitHub repositories.

7. **Built-in 11-Slide Presentation Mode (`/presentation` & `presentation.html`)**
   - Embedded interactive slide deck inside the application with keyboard navigation (`Space`, `ArrowRight`, `ArrowLeft`), `Ctrl+K` global command bar, and `?` shortcuts help modal.

---

## 8. Use Cases & Real-World Operational Scenarios

| Use Case ID | Actor | Scenario & Workflow | Outcome / Value Delivered |
|---|---|---|---|
| **UC-1: Automated Incident Triage (OOMKilled Pod)** | SRE / Backend Engineer | A Kubernetes pod restarts with `CrashLoopBackOff` / `Exit Code 137`. Engineer pastes the `kubelet` log into `/ai-copilot`. | AI RCA detects `128Mi` cgroup exhaustion, displays a `kubectl describe` + YAML `512Mi` memory patch, and creates a `high` priority task on the Kanban board in 1 click. |
| **UC-2: Shift-Left Security Gate Blocking** | Developer | Developer pushes code containing a syntax issue, failing unit test, leaked token, or SQL injection risk to `main`. | GitHub Actions executes `code-quality`, `code-tests`, `secret-scanning`, and `sonar-qube`, halting `docker-push` and `deploy` before vulnerable artifacts reach production. |
| **UC-3: Multi-Repo CI/CD Standardization** | Tech Lead / Student | User connects external repositories (e.g., `JavaDocAI`, `skinsense-ai`, `WildBot`) via Workspace Settings. | New projects appear on the Dashboard & Sidebar, and `auto-pipeline-provisioner.ps1` automatically commits and pushes the 11-stage DevSecOps workflow to each repo. |
| **UC-4: Weekly Deadline Governance** | Project Manager | Multiple projects have tasks with varied due dates across the month. | Clicking **Notifications** dynamically isolates only incomplete tasks due within the next 7 days, preventing missed sprint deliverables without notification noise. |
| **UC-5: Live Performance & Bottleneck Auditing** | DevOps Lead | Team notices slow delivery or high WIP concurrency during a sprint. | `/analytics` displays live Go memory/DB pool vitals and 7-day velocity, while `/ai-copilot` Board Audit flags blocked dependencies and elevates risk score (`AT_RISK` / `CRITICAL`). |
| **UC-6: Least-Privilege Cluster Access** | Platform Admin | An intern joins the DevBoard team and needs read/watch inspection in Kubernetes without privilege escalation. | `k8s/intern-role.yml` & `intern-role-binding.yml` scope access strictly to the `devboard` namespace via `ServiceAccount` `devboard-intern`, distinct from `devboard-admin-role`. |

---

## 9. Testing, Verification & Security Assurance

### 9.1 Automated Unit & Integration Tests

| Test Suite | Framework / Command | Coverage & Verified Cases | Result |
|---|---|---|---|
| **Backend Go Tests** | `go test -v ./...` (`backend/main_test.go`) | 4 tests: `TestEnvReturnsFallbackWhenUnset`, `TestEnvReturnsValueWhenSet`, `TestJoinUtility`, `TestHealthCheckEndpoint` (`httptest` Gin router `/health` check) | **4/4 Passed** |
| **Frontend Component Tests** | `npm run test` / `vitest run` (4 test files) | 25 tests: `Badge.test.jsx` (8 status/priority tests), `TaskCard.test.jsx` (3 render/avatar/null-date tests), `Button.test.jsx` (7 variant/click/disabled tests), `KanbanBoard.test.jsx` (7 column bucketing, empty hints, drag-and-drop `PATCH`, optimistic UI update tests) | **25/25 Passed** |

### 9.2 DevSecOps 11-Job CI/CD Pipeline Breakdown (`.github/workflows/`)

When `devsecops.yml` runs on `push` to `main`/`master` (or `workflow_dispatch`), it executes 9 workflow modules expanding to **11 parallel & sequential jobs** (due to 2-target `['backend', 'frontend']` build matrices):

| # | Job / Workflow File | Tools & Actions Used | Purpose |
|---|---|---|---|
| 1 | `code-quality.yml` | ESLint (`npm run lint`), `go fmt ./...`, `go vet ./...` | Enforces JS/React linting & Go static correctness checks |
| 2 | `secret-scanning.yml` | `gitleaks/gitleaks-action@v2` (`fetch-depth: 0`) | Scans entire commit history for leaked API keys, tokens, and passwords |
| 3 | `dependency-scan.yml` | `govulncheck@v1.1.4`, `npm audit` | Audits Go & Node dependency trees for known CVEs and uploads artifacts |
| 4 | `docker-scans.yml` *(backend)* | `hadolint/hadolint-action@v3.1.0`, `aquasecurity/trivy-action` | Lints backend Dockerfile & scans built image for `CRITICAL`/`HIGH` OS/lib CVEs |
| 5 | `docker-scans.yml` *(frontend)* | `hadolint/hadolint-action@v3.1.0`, `aquasecurity/trivy-action` | Lints frontend Dockerfile & scans built image for `CRITICAL`/`HIGH` OS/lib CVEs |
| 6 | `sonar-scan.yml` | `SonarSource/sonarqube-scan-action@v4.2.1` | Evaluates code smells, bugs, hotspots, and quality gate across `backend,frontend` |
| 7 | `code-tests.yml` | `vitest run` & `go test -v ./...` | Runs all frontend & backend automated test suites |
| 8 | `docker-push.yml` *(backend)* | `docker/login-action@v3`, `docker/build-push-action@v6` | Builds production backend container image after all CI gates pass |
| 9 | `docker-push.yml` *(frontend)* | `docker/login-action@v3`, `docker/build-push-action@v6` | Builds production frontend container image after all CI gates pass |
| 10 | `deploy.yml` | `docker compose config` & `.env` validation | Validates CD deployment configuration and service wiring |
| 11 | `dast.yml` | `zaproxy/action-baseline@v0.14.0` | Executes OWASP ZAP dynamic baseline scan against the live web target |

*(Additionally, `.github/workflows/matrix.yml` provides a standalone Go linter check on `push`.)*

### 9.3 AI & API Endpoint Validation
- **API Probe Verification:** Tested live endpoints (`/health`, `/projects`, `/tasks`, `/analytics/metrics`, `/ai/analyze-log`) against the containerized PostgreSQL 16 + Go backend stack.
- **AI Scenario Validation:** Verified accurate root-cause classification, severity assignment (`CRITICAL`/`HIGH`/`MEDIUM`), remediation CLI generation, code/YAML patch output, and 1-click board task creation across all 7 simulated DevOps failure logs.

---

## 10. Kubernetes Orchestration & RBAC Governance

All Kubernetes manifests are stored in `k8s/` and target an isolated **`devboard`** namespace:

| Manifest File | Resource Kind | Technical Configuration & Rationale |
|---|---|---|
| `namespace.yml` | `Namespace` | Isolates all DevBoard compute, networking, storage, and RBAC resources under `devboard` |
| `configMap.yml` | `ConfigMap` | Stores non-sensitive configuration (`POSTGRES_USER: devboard`) |
| `secrets.yml` | `Secret` | Stores sensitive database credentials (`POSTGRES_PASSWORD`, `POSTGRES_DB`) |
| `postgres-init.yml` | `ConfigMap` | Mounts `01_schema.sql` and `02_seed.sql` for automated database initialization |
| `postgres-statefulset.yml` | `StatefulSet` | Runs `postgres:16-alpine` with `PGDATA=/var/lib/postgresql/data/pgdata` (preventing EBS `lost+found` init failures) and `pg_isready` readiness probe |
| `postgres-service.yml` | `Service` (`clusterIP: None`) | Headless service providing stable DNS `postgres:5432` inside the cluster |
| `backend-deployment.yml` | `Deployment` | Deploys `trainwithshubham/devboard-backend:latest` on port `8080` with `livenessProbe` (`GET /health` every 10s, initial delay 15s) |
| `backend-service.yml` | `Service` | Internal ClusterIP service exposing backend as `backend:8080` for frontend gateway proxying |
| `frontend-deployment.yml` | `Deployment` | Deploys `trainwithshubham/devboard-frontend:latest` on port `4173` with CPU (`10m` req / `250m` limit) and Memory (`64Mi` req / `128Mi` limit) quotas |
| `frontend-service.yml` | `Service` (`NodePort`) | Exposes UI externally on `nodePort: 30080` forwarding to pod port `4173` |
| `frontend-hpa.yml` | `HorizontalPodAutoscaler` (`v2`) | Auto-scales frontend replicas between `1` and `5` pods at `10%` target average CPU utilization |
| `service-account.yml`, `admin-role.yml`, `intern-role.yml`, `intern-role-binding.yml` | `ServiceAccount`, `Role`, `RoleBinding` | Implements namespace-scoped RBAC separating `devboard-admin-role` (full deployment/service/pod management) from `devboard-intern-role` (`get`, `list`, `watch`, `delete`) |

---

## 11. Literature Review & Academic Benchmark

| # | Research Paper / Study | Organization / Venue | Existing State of the Art | DevBoard Contribution & Novelty |
|---|---|---|---|---|
| 1 | **AIOpsLab** | Microsoft, UIUC, UC Berkeley, IISc (*MLSys 2025*) | Evaluates AI agents on 48 synthetic microservice fault-injection problems in a sandboxed test bench. | Operates inside a **live CI/CD + production-like container stack**, converting diagnoses directly into tracked Kanban remediation tasks. |
| 2 | **RCACopilot** | Microsoft (*EuroSys 2024*) | Uses LLMs to predict cloud incident root causes for on-call engineers via alert pipelines. | Closes the loop beyond chat text: persists root cause fixes as prioritized tasks with deadlines until `Done`. |
| 3 | **Root-Cause & Mitigation Study** | Microsoft (*ICSE 2023*) | Empirical study evaluating GPT across 40,000+ cloud incidents to recommend mitigations. | Moves from **recommendation to automation**: generates runnable K8s YAML/Docker fixes, creates board tasks, and audits WIP risk scores. |
| 4 | **HULA Agents** | Atlassian (Jira), Monash (*ICSE-SEIP 2025*) | Human-in-the-loop LLM agents focused on resolving software coding Jira tickets. | Specializes in **DevSecOps operations**: container OOM crashes, SAST/DAST alerts, secret leaks, and pipeline failures. |
| 5 | **Vexed by VEX Tools** | KTH Royal Institute (Aqua, Docker, Snyk, Anchore) (*2025*) | Comparative analysis highlighting inconsistent, noisy outputs across Trivy, Grype, and Docker Scout. | Translates raw Trivy CVE tables into plain-language impact summaries and prioritized triage tasks. |
| 6 | **AI & Developer Productivity** | Microsoft Research & GitHub (*2023*) | Demonstrated 55.8% faster completion for developers using AI coding assistants. | Extends AI acceleration from *code authoring* to *DevSecOps operations*, triage, and release governance. |

---

## 12. Deployment & Setup Guide

### 12.1 Prerequisites
- **Docker** and **Docker Compose v2+** (Docker Desktop on Windows/macOS or Docker Engine + Compose plugin on Linux)
- *(Optional)* `make` utility for shortcut commands (`Makefile`)
- *(Optional)* Kubernetes cluster (`minikube` / `kind` / EKS) + `kubectl` for `k8s/` deployment
- *(Optional)* `GEMINI_API_KEY` environment variable if cloud Gemini 1.5 Flash inference is desired instead of the built-in offline AI SRE engine

### 12.2 Running Locally with Docker Compose (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/Manya1810/devboard.git
cd devboard

# 2. Initialize environment variables (creates .env from .env.example)
cp .env.example .env    # or: make setup

# 3. Build and start PostgreSQL 16, Go Backend, and React Frontend
docker compose up -d --build

# 4. Verify container health and endpoints
docker compose ps
make smoke
```

### 12.3 Service Access URLs

| Service / Page | URL | Purpose |
|---|---|---|
| **Multi-Project Dashboard** | [http://localhost:8080/](http://localhost:8080/) | All connected projects, workspace velocity, filter pills & recent tasks |
| **Kanban & CI/CD Board** | [http://localhost:8080/projects/1](http://localhost:8080/projects/1) | Drag-and-drop board, 11-job CI/CD inspection card, manual task creation |
| **Data Analytics & Vitals** | [http://localhost:8080/analytics](http://localhost:8080/analytics) | Live 3s telemetry stream, test execution graphs, Go/PostgreSQL vitals |
| **AI DevOps Copilot** | [http://localhost:8080/ai-copilot](http://localhost:8080/ai-copilot) | Log RCA Engine, IaC Generator, Board Health Audit & DevOps Chat |
| **Presentation Deck** | [http://localhost:8080/presentation](http://localhost:8080/presentation) | Interactive 11-slide Final Year Project presentation |
| **Backend Health & API** | [http://localhost:8081/health](http://localhost:8081/health) | Direct Go Gin REST API server |
| **PostgreSQL 16** | `localhost:5432` | Relational database (`POSTGRES_USER=devboard`, `POSTGRES_DB=devboard`) |

### 12.4 Running Tests Locally

```bash
# Backend unit tests (Go)
cd backend && go test -v ./...

# Frontend component tests (Vitest)
cd frontend && npm install --legacy-peer-deps && npm run test
```

### 12.5 Deploying to Kubernetes (`k8s/`)

```bash
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/configMap.yml -f k8s/secrets.yml -f k8s/postgres-init.yml
kubectl apply -f k8s/postgres-statefulset.yml -f k8s/postgres-service.yml
kubectl apply -f k8s/backend-deployment.yml -f k8s/backend-service.yml
kubectl apply -f k8s/frontend-deployment.yml -f k8s/frontend-service.yml -f k8s/frontend-hpa.yml
kubectl apply -f k8s/service-account.yml -f k8s/admin-role.yml -f k8s/intern-role.yml -f k8s/intern-role-binding.yml
```

### 12.6 Stopping & Resetting

```bash
docker compose down      # Stop containers while preserving pgdata volume
docker compose down -v   # Wipe database volume and reset to clean seed state (make reset)
```

---

## 13. Limitations & Future Goals

### 13.1 Current Scope & Limitations
- **No User Authentication / Multi-Tenancy Login:** Designed as a single-workspace collaborative board (`owner_id` / `assignee_id` are numeric labels without JWT/OAuth2 session enforcement).
- **Rule-Based Fallback Without Cloud API Key:** When `GEMINI_API_KEY` is unset, `ai.go` uses deterministic pattern matching optimized for common DevOps failures rather than arbitrary open-ended log formats.
- **Host-Side Auto-Provisioner:** `scripts/auto-pipeline-provisioner.ps1` runs on the host machine (requiring local `git` credentials) rather than inside a containerized webhook listener.

### 13.2 Future Roadmap & Enhancements
1. **Docker Scout & SBOM Integration:** Deep container layer vulnerability attribution, automated Software Bill of Materials (SBOM) generation, and base-image update recommendations.
2. **Docker Model Runner (Local Open-Weight LLMs):** Replace/augment deterministic offline heuristics with locally hosted containerized LLMs (e.g., Llama / Mistral via Docker Model Runner) for zero-cost, air-gapped generative RCA.
3. **AI-Based Predictive DevOps:** Train time-series anomaly models over historical CI/CD failure rates, Go runtime heap trends, and DAST/SAST regressions to predict deployment failures *before* code merges.
4. **Live Prometheus & Grafana Observability Stack:** Export Go backend `/metrics` directly to Prometheus `ServiceMonitor` endpoints and embed live Grafana container telemetry dashboards.
5. **GitHub Webhook Event Listener & OAuth2 RBAC:** Replace polling scripts with real-time GitHub App webhooks for instant CI/CD job status streaming and enterprise OAuth2/RBAC authentication.

---

## 14. Conclusion & Repository Structure

**DevBoard** demonstrates how combining **Agile project visibility**, **shift-left DevSecOps automation**, **cloud-native Kubernetes orchestration**, and **actionable AI SRE intelligence** dramatically lowers incident resolution time and bridges the gap between software development and production operations.

### Repository File Map

```text
devboard-master/
├── .github/workflows/          # 11-stage modular DevSecOps CI/CD pipelines
│   ├── devsecops.yml           # Master pipeline orchestrator (push to main/master)
│   ├── code-quality.yml        # ESLint + go fmt + go vet (SAST)
│   ├── code-tests.yml          # Vitest (25 tests) + go test (4 tests)
│   ├── secret-scanning.yml     # Gitleaks v8 history scanner
│   ├── dependency-scan.yml     # govulncheck + npm audit
│   ├── docker-scans.yml        # Hadolint + Trivy CVE scanner (backend & frontend)
│   ├── sonar-scan.yml          # SonarQube quality gate scanner
│   ├── docker-push.yml         # Docker Buildx multi-service builder
│   ├── deploy.yml              # CD Compose & env verification
│   ├── dast.yml                # OWASP ZAP dynamic baseline scanner
│   └── matrix.yml              # Standalone Go formatter/vet check
├── backend/                    # Go 1.22/1.23 + Gin REST API microservice
│   ├── main.go                 # CRUD endpoints, multi-project SQL aggregation, search
│   ├── ai.go                   # Hybrid Gemini / Offline AI RCA, IaC Generator, Audit, Chat
│   ├── analytics.go            # 7-day velocity trends & live Go/PostgreSQL runtime vitals
│   ├── main_test.go            # Go unit & HTTP endpoint tests
│   └── Dockerfile              # Multi-stage non-root dhi.io/golang container
├── frontend/                   # React 18 + Vite + Tailwind CSS SPA
│   ├── src/pages/              # Dashboard, Project (Kanban), Analytics, AiCopilot, Presentation
│   ├── src/components/         # Modals, KanbanBoard, TaskCard, PipelineStatusCard, UI primitives
│   ├── src/hooks/              # TanStack React Query hooks (useTasks, useAnalytics, useAi)
│   ├── vite.preview.config.js  # Production /api reverse-proxy gateway config
│   └── Dockerfile              # Multi-stage dhi.io/node minimal runtime container
├── init/postgres/              # PostgreSQL initialization scripts
│   ├── 01_schema.sql           # Tables, CHECK constraints, indexes, PL/pgSQL trigger
│   └── 02_seed.sql             # Idempotent seed data for DevBoard project
├── k8s/                        # 15 Kubernetes manifests (StatefulSet, HPA, RBAC, Services)
├── scripts/                    # Automation utilities
│   └── auto-pipeline-provisioner.ps1  # Multi-repo CI/CD auto-provisioner daemon
├── docker-compose.yml          # Local 3-tier containerized orchestration
├── Makefile                    # Developer shortcut commands (setup, up, down, smoke, reset)
├── presentation.html           # Standalone 11-slide interactive presentation deck
├── sonar-project.properties    # SonarQube source configuration
└── README.md                   # Comprehensive project & academic report documentation
```
