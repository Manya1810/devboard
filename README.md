# DevBoard — AI-Powered DevOps Task Board & DevSecOps Intelligence Engine

> **Final Year Engineering Project**  
> **Team Members:** Manya • Rohit • Neeraz  
> **Tech Stack:** React 18 (Vite, Tailwind CSS) • Go (Gin REST API) • PostgreSQL 16 • Docker & Kubernetes • GitHub Actions DevSecOps (11 Jobs) • Hybrid AI SRE Copilot  
> **GitHub Repository:** [https://github.com/Manya1810/devboard](https://github.com/Manya1810/devboard)

---

## 📌 1. What is DevBoard & Why Did We Build It?

In most software projects, developers use completely separate tools for task tracking, testing, security checks, container deployment, and debugging errors. Because nothing is connected in one place, three big problems happen:

1. **Tasks Are Scattered:** Work is spread across chats, notes, and separate trackers, so teams cannot clearly see what is blocked or which deadline is coming up this week.
2. **Errors Are Hard to Understand:** When a Docker container or Kubernetes pod crashes (`CrashLoopBackOff` / `OOMKilled`) or a CI/CD pipeline fails, developers waste hours reading confusing terminal logs.
3. **Releases Are Risky:** Running builds, security scans, and tests manually at the last minute causes surprises and bugs on release day.

**DevBoard solves all three problems in one unified dashboard.** It puts **Multi-Project Kanban Task Tracking**, **Automated 11-Stage DevSecOps CI/CD Testing**, **Live System Telemetry**, and an **AI DevOps Helper (Copilot)** together in a single containerized app.

### Before DevOps vs. After DevBoard

| Area | Before (Manual Way) | After (With DevBoard) |
|---|---|---|
| **Building & Testing** | Built manually; "works on my machine" issues | Every `git push` automatically runs unit tests, builds, and checks |
| **Security Checks** | Bugs, leaked API keys, and vulnerabilities found too late | Secret leaks, bad packages, and container CVEs caught automatically on every commit |
| **Deployment** | Commands typed manually step by step | One command (`docker compose up -d --build`) or ready-made Kubernetes YAML files |
| **Debugging Crashes** | Reading raw logs line by line | AI Copilot explains the root cause, gives exact fix commands, and creates a Kanban task |
| **Tracking Progress** | Asking teammates manually for updates | Live Dashboard shows all projects, blocked tasks, weekly deadlines, and a Risk Score (`0–100`) |

### How DevBoard Helps Teams Deliver on Time
1. **Faster Fixes:** Less time spent reading raw logs because AI points straight to the error and exact fix.
2. **Fewer Surprises:** Broken code and security risks are stopped inside the CI/CD pipeline before deployment.
3. **Clear Visibility:** Managers see blocked tasks, sprint speed, weekly deadlines, and risk scores early.
4. **Repeatable Releases:** Every environment runs the same verified Docker images.

---

## 🛠️ 2. Full Step-by-Step Methodology (How the Project Works)

DevBoard is built using a **7-Phase Cloud-Native & DevSecOps Methodology**:

```text
Developer (git push)
   │
   ▼
GitHub Repository ──▶ GitHub Actions DevSecOps Pipeline (11 Jobs)
                          ├── 1.  Code Quality (ESLint, go fmt, go vet)
                          ├── 2.  Secret Scanning (Gitleaks v8)
                          ├── 3.  Dependency Checks (govulncheck & npm audit)
                          ├── 4.  Docker Scan - Backend (Hadolint + Trivy)
                          ├── 5.  Docker Scan - Frontend (Hadolint + Trivy)
                          ├── 6.  SonarQube SAST Scan (Static Security Gate)
                          ├── 7.  Code Tests (Go unit tests + React Vitest)
                          ├── 8.  Docker Build & Push - Backend
                          ├── 9.  Docker Build & Push - Frontend
                          ├── 10. Deploy Verification (CD Compose & Config Check)
                          └── 11. OWASP ZAP DAST Scan (Live Web Security Audit)
                                    │
                                    ▼
                     Containerized Application (Docker Compose / Kubernetes)
                          ├── Frontend UI (React 18 + Vite Proxy @ :8080 -> :4173)
                          ├── Backend API (Go + Gin Framework @ :8081 -> :8080)
                          ├── Database    (PostgreSQL 16 @ :5432)
                          ├── AI Copilot  (Gemini 1.5 Flash + Offline SRE Engine v2.4)
                          └── Universal Runner Daemon (Runs 11 checks on ANY repo added in Settings)
```

### Phase 1: Database Design (`PostgreSQL 16`)
- We created two clean tables in `init/postgres/01_schema.sql`: **`projects`** and **`tasks`**, plus an auto-created **`pipeline_runs`** table managed by `backend/pipeline.go`.
- Every task belongs to a project (`project_id` foreign key with `ON DELETE CASCADE`, so deleting a project automatically removes all its tasks).
- Database rules (`CHECK` constraints) ensure task statuses can only be `todo`, `in_progress`, `blocked`, or `done`, and priorities can only be `low`, `medium`, or `high`.
- A PostgreSQL trigger (`touch_updated_at`) automatically updates the `updated_at` timestamp whenever a task is moved or edited.

### Phase 2: Backend API Server (`Go + Gin`)
- Built in Go (`backend/main.go`, `ai.go`, `analytics.go`, `pipeline.go`) using the Gin web framework.
- On startup, the backend waits safely for PostgreSQL to become healthy, initializes the `pipeline_runs` table, and serves fast REST APIs.
- All SQL queries use safe parameterized inputs (`$1`, `$2`, ...) to prevent SQL injection attacks, and `PATCH /tasks/:id` strictly whitelists only allowed fields (`title`, `description`, `status`, `priority`).
- Calculates real-time task totals (`total_tasks`, `done_tasks`, `in_progress_tasks`, `blocked_tasks`, `todo_tasks`, `completion_pct`) per project using SQL `LEFT JOIN` and `GROUP BY`.

### Phase 3: Frontend Web Application (`React 18 + Vite + Tailwind CSS`)
- Built a modern multi-page Single Page Application (SPA) using React 18, React Router, and TanStack React Query.
- **Multi-Project Dashboard:** Shows overall workspace velocity, clickable filter pills (`All Projects` or single project), a dedicated card for every added project with its GitHub link and task counts, and recent tasks across all projects.
- **Kanban Board & Manual Tasks:** Drag-and-drop cards across 4 columns (`To do`, `In progress`, `Blocked`, `Done`) with optimistic UI updates, plus manual task creation with calendar **Due Date** and **Time Estimate**, and an expandable Task Details popup.
- **Weekly Deadline Notifications:** Automatically checks active (non-done) tasks across all projects and alerts only for tasks whose deadline falls within the **next 7 days** (`Due today` or `N days left`).
- **Global Search Bar (`Ctrl + K`):** Searches across **all projects**, **all tasks** (by title, description, or `#id`), and **workspace pages/commands**, opening the exact project board and task modal directly.

### Phase 4: Hybrid AI DevOps Copilot (`backend/ai.go`)
DevBoard uses a **Dual-Mode AI System** so it never goes down:
1. **Cloud AI Mode (Optional):** If `GEMINI_API_KEY` is provided, it sends failure logs to Google **Gemini 1.5 Flash** (`gemini-1.5-flash`) for deep analysis.
2. **Built-in Offline AI Engine (`DevOps-Intelligence-Engine v2.4`):** Works automatically even without internet or an API key. It analyzes logs for 10 major failure scenarios (Kubernetes `OOMKilled`, Python `SyntaxError`/`pytest`, Go/Vitest test failures, SonarQube SAST, PostgreSQL pool exhaustion, Docker/npm dependency errors, Trivy CVEs, Gitleaks secret leaks, OWASP ZAP headers, and Dockerfile/CORS security warnings).
- **Works Across ALL Projects:** Users can switch target projects (`DevBoard`, `JavaDocAI`, `Skinsense ai`, `WildBot`, `MADAPPS`, or any newly added project), auto-load that project's failing CI/CD logs, diagnose root cause + CLI fix + code patch, create a Kanban task in that project with 1 click, generate YAML/Bash configs, or run a **Board Health & Risk Audit** (`0–100` risk score).

### Phase 5: Universal 11-Stage CI/CD & Multi-Repo Runner (`scripts/auto-pipeline-provisioner.ps1`)
- In **Settings**, a user can paste **any public GitHub repository URL** (from their own GitHub account or anyone else's GitHub ID, like `https://github.com/owner/repo`).
- When a repository is added:
  1. It is saved in PostgreSQL and appears in the Sidebar and Dashboard.
  2. The **Universal Runner Daemon** detects the new project within 4 seconds, clones the repository, and detects the programming language (**Node.js/React, Go, Python, Java/Android Gradle, Docker**).
  3. It runs **all 11 real DevSecOps checks** (code syntax/linting, real unit tests like `pytest`/`go test`/`vitest`/`JUnit`, dependency check, Dockerfile lint, Compose check, SAST code scan, secret leak scan, app build, frontend bundle build, deployment check, and web security header audit) and sends live results to DevBoard UI.
  4. If the user has push permission to that GitHub repository, it also commits and pushes a real language-aware `.github/workflows/devsecops.yml` file to GitHub Actions. If it is a third-party read-only repo, all 11 checks still run and appear inside DevBoard cleanly.

### Phase 6: Containerization (`Docker` & `Docker Compose`)
- Backend and Frontend use **multi-stage Docker builds** based on **Docker Hardened Images (`dhi.io`)** (`dhi.io/golang:1-alpine` running as `USER nonroot`, and `dhi.io/node:26`).
- `frontend/vite.preview.config.js` acts as the internal gateway, forwarding all `/api/*` browser calls to `http://backend:8080`.
- `docker-compose.yml` starts PostgreSQL, waits for its healthcheck (`pg_isready`), then starts Backend and Frontend together.

### Phase 7: Kubernetes Deployment & Security (`k8s/`)
- All 15 Kubernetes YAML files live in `k8s/` inside the `devboard` namespace.
- Uses `StatefulSet` for PostgreSQL persistence, `ConfigMap` & `Secret` for environment separation, `livenessProbe` & `readinessProbe` for auto-healing, `HorizontalPodAutoscaler` (`HPA`) to scale frontend pods from 1 to 5 on CPU load, and **RBAC** (`devboard-admin-role` vs `devboard-intern-role`) for least-privilege access.

---

## 📂 3. Complete File-by-File Guide (What Each File Does)

### A. Root Folder Files

| File | What It Does (Simple Explanation) |
|---|---|
| `docker-compose.yml` | Runs all 3 services (`postgres`, `backend`, `frontend`) together locally using one command (`docker compose up -d`). |
| `Makefile` | Short terminal shortcuts: `make setup`, `make up`, `make down`, `make logs`, `make ps`, `make reset`, `make smoke`. |
| `.env.example` / `.env` | Stores ports (`8080`, `8081`, `5432`) and PostgreSQL credentials (`devboard` / `devboard`). |
| `.gitignore` / `.dockerignore` | Tells Git and Docker which unnecessary files (like `node_modules`, `.env`, caches) to ignore. |
| `sonar-project.properties` | Tells SonarQube the project key (`devboard`) and which folders to scan (`backend,frontend`). |
| `presentation.html` | Standalone 11-slide Final Year Project presentation deck viewable directly in any browser. |
| `README.md` | Main project guide explaining overview, methodology, every file, and how testing works. |
| `PROJECT_REPORT.md` | Full structured academic project report with chapters, ER/flow diagrams, API tables, and use cases. |

### B. Backend Folder (`backend/`)

| File | What It Does |
|---|---|
| `backend/main.go` | Main Go + Gin server. Connects to PostgreSQL, registers routes, handles `/health`, `/projects` (with live task count aggregation), `/tasks` CRUD, and cross-project `/search` (by title, description, or `#id`). |
| `backend/ai.go` | Hybrid AI SRE Engine. Handles `/ai/analyze-log` (Gemini 1.5 Flash + 10-pattern offline RCA), `/ai/generate-task` (YAML/Bash generator), `/ai/board-summary` (sprint + CI/CD risk audit), and `/ai/chat` (DevOps Q&A). |
| `backend/analytics.go` | Handles `/analytics/metrics`. Calculates task completion %, status/priority counts, 7-day sprint velocity trend, and live Go runtime vitals (active goroutines, memory MB, DB pool stats). |
| `backend/pipeline.go` | Creates the `pipeline_runs` PostgreSQL table and handles `/projects/:id/pipeline`, `/projects/:id/pipeline/run`, and `/pipelines/pending` so real 11-stage CI/CD test results are stored and synced per project. |
| `backend/main_test.go` | Go unit & HTTP integration tests (`TestEnvReturnsFallbackWhenUnset`, `TestEnvReturnsValueWhenSet`, `TestJoinUtility`, `TestHealthCheckEndpoint`). |
| `backend/go.mod` & `go.sum` | Go dependency manifest (`gin-gonic/gin v1.10.0`, `lib/pq v1.10.9`) and checksum lockfile. |
| `backend/Dockerfile` | Multi-stage Dockerfile compiling a static Go binary and running it safely as `USER nonroot`. |

### C. Frontend Folder (`frontend/`)

| File / Folder | What It Does |
|---|---|
| `frontend/package.json` | Lists React 18, Vite, Tailwind CSS, TanStack React Query, Tabler Icons, and Vitest test dependencies. |
| `frontend/Dockerfile` | Multi-stage Dockerfile that runs `npm run build` and serves the production app via `vite preview` on port `4173`. |
| `frontend/vite.preview.config.js` | Proxies `/api/*` requests from the browser inside Docker straight to `http://backend:8080`. |
| `frontend/src/App.jsx` | Sets up app routes: `/`, `/projects/:id`, `/analytics`, `/ai-copilot`, and `/presentation`. |
| `frontend/src/api/client.js` | Lightweight `fetch` wrapper (`api.get`, `api.post`, `api.patch`, `api.delete`) with clean JSON error handling. |
| **Hooks (`src/hooks/`)** | `useTasks.js` (projects/tasks CRUD & cache invalidation), `useAi.js` (AI RCA, generator, audit, chat), `useAnalytics.js` (live 3-second polling metrics). |
| **Pages (`src/pages/`)** | • `DashboardPage.jsx`: Multi-project overview, filter pills, all project cards, workspace velocity, AI SRE banner.<br>• `ProjectPage.jsx`: Kanban board / List toggle, `+ New task`, Delete project, live 11-stage pipeline card.<br>• `AnalyticsPage.jsx`: Live velocity area chart, status donut chart, automated test execution & quality graphs, Go/DB vitals, JSON export.<br>• `AiCopilotPage.jsx`: Target project selector across all projects, auto-loaded pipeline log RCA, IaC Generator, Board Health Audit, DevOps Chat.<br>• `PresentationPage.jsx`: Embeds the 11-slide `presentation.html` inside the app with arrow/space keyboard navigation. |
| **Layout (`src/components/layout/`)** | `AppShell.jsx` (overall layout + `?` / `Alt+1..4` shortcuts), `Sidebar.jsx` (project list + real dynamic `owner/repo` GitHub links), `Topbar.jsx` (breadcrumbs + AI badge + bell + theme + profile), `CommandBar.jsx` (`Ctrl+K` global cross-project search for tasks, projects & pages), `ThemeToggle.jsx`, `ProfileMenu.jsx`. |
| **Tasks & DevOps (`src/components/tasks/`, `devops/`)** | `KanbanBoard.jsx` (4-column drag-and-drop + auto-open task from search), `TaskCard.jsx`, `TaskList.jsx`, `TaskCreateModal.jsx` (manual title, due date, time estimate, status, priority), `PipelineStatusCard.jsx` (live 11-job status bar, test counts, stack badge, Re-Run button, and expandable job grid). |
| **Modals (`src/components/modals/`)** | `SettingsModal.jsx` (add ANY GitHub URL to attach 11 CI/CD checks, remove projects, polling rate), `ProjectCreateModal.jsx` (create new project), `NotificationsModal.jsx` (alerts only for tasks due within 7 days), `TaskDetailsModal.jsx` (expand, edit stage/priority, delete), `ShortcutsModal.jsx`, `ProfileModal.jsx`. |
| **Tests (`src/**/*.test.jsx`)** | Unit/component tests for `Badge`, `Button`, `TaskCard`, and `KanbanBoard` drag-and-drop. |

### D. Database, Automation, CI/CD & Kubernetes Folders

| Folder / File | What It Does |
|---|---|
| `init/postgres/01_schema.sql` | Creates `projects` & `tasks` tables, status/priority `CHECK` constraints, indexes, and auto-update timestamp trigger. |
| `init/postgres/02_seed.sql` | Pre-loads the primary `DevBoard` project (#1) with 21 DevOps & DevSecOps tasks. |
| `scripts/auto-pipeline-provisioner.ps1` | Background watcher daemon: clones any newly added GitHub repository, detects stack, runs all 11 real checks + unit tests, reports results to DevBoard, and pushes GitHub Actions YAML when writable. |
| `.github/workflows/devsecops.yml` | Master CI/CD workflow running all 11 jobs on every push to `main`/`master`. |
| `.github/workflows/code-quality.yml` | Runs ESLint (frontend) + `go fmt` / `go vet` (backend). |
| `.github/workflows/secret-scanning.yml` | Runs Gitleaks v8 across full commit history to catch leaked API keys/passwords. |
| `.github/workflows/dependency-scan.yml` | Runs `govulncheck` (Go) and `npm audit` (Node) to catch vulnerable libraries. |
| `.github/workflows/docker-scans.yml` | Matrix job for both `backend` & `frontend`: runs Hadolint on Dockerfiles + Trivy CVE scan on built images. |
| `.github/workflows/sonar-scan.yml` | Runs SonarQube SAST scan across `backend,frontend`. |
| `.github/workflows/code-tests.yml` | Runs React Vitest (`npm run test`) and Go tests (`go test -v ./...`). |
| `.github/workflows/docker-push.yml` | Matrix job building `backend` and `frontend` Docker images (only runs after all CI checks pass). |
| `.github/workflows/deploy.yml` | Verifies deployment environment & `docker compose config` after image build. |
| `.github/workflows/dast.yml` | Runs OWASP ZAP Baseline dynamic security scan. |
| `.github/workflows/matrix.yml` | Standalone Go formatter/vet check workflow. |
| `k8s/` (15 YAML files) | `namespace.yml`, `configMap.yml`, `secrets.yml`, `postgres-init.yml`, `postgres-statefulset.yml`, `postgres-service.yml`, `backend-deployment.yml`, `backend-service.yml`, `frontend-deployment.yml`, `frontend-service.yml`, `frontend-hpa.yml`, `service-account.yml`, `admin-role.yml`, `intern-role.yml`, `intern-role-binding.yml`. |

---

## 🧪 4. How We Tested Everything (Complete Testing Summary)

We tested the project at **6 different levels** to make sure every feature works properly:

### Level 1: Backend Unit & Endpoint Tests (`Go`)
- **Command:** `cd backend && go test -v ./...`
- **File:** `backend/main_test.go`
- **Tests Run (4/4 Passed):**
  - `TestEnvReturnsFallbackWhenUnset` & `TestEnvReturnsValueWhenSet` (environment config helper)
  - `TestJoinUtility` (SQL clause builder helper)
  - `TestHealthCheckEndpoint` (`httptest` Gin router check returning HTTP `200` JSON `{"service":"backend","status":"ok"}`)

### Level 2: Frontend Component & Drag-and-Drop Tests (`Vitest`)
- **Command:** `cd frontend && npm run test`
- **Tests Run (25/25 Passed across 4 files):**
  - `Badge.test.jsx` (8 tests): checks `done`, `in_progress`, `blocked`, `todo` badges + `high`/`medium`/`low` priorities.
  - `TaskCard.test.jsx` (3 tests): checks task card rendering, avatar display, and handling missing `due_date`.
  - `Button.test.jsx` (7 tests): checks primary/secondary/ghost/danger styles, click handlers, and disabled state.
  - `KanbanBoard.test.jsx` (7 tests): checks 4-column rendering, bucketing tasks, empty hints, optimistic UI updates, and firing `PATCH` only when moved to a different column.

### Level 3: Automated 11-Job GitHub Actions CI/CD Testing
- Every push to `main` on `https://github.com/Manya1810/devboard/actions` automatically runs all 11 DevSecOps jobs (`code-quality`, `secret-scanning`, `dependency-checks`, `docker-checks` backend & frontend, `sonar-qube`, `code-tests`, `docker-push` backend & frontend, `deploy`, and `dast-scan`).
- Verified that broken tests (e.g., an earlier missing `useDeleteTask` mock in `KanbanBoard.test.jsx`) properly failed the CI job and blocked downstream build/deploy jobs until fixed.

### Level 4: Real Multi-Repository Testing (Pass & Intentional Failure Tests)
We added multiple real GitHub repositories in **Settings** and verified the **Universal 11-Stage Runner** with both **passing** and **intentionally failing** commits:

| Project Tested | Repository | Language Stack | Test Result Observed |
|---|---|---|---|
| **DevBoard** | `Manya1810/devboard` | Go 1.22, React 18, Postgres 16, Docker, K8s | `11/11` checks passed, `29/29` unit tests passed |
| **Skinsense ai** | `Manya1810/skinsense-ai` | Python, Docker | `9/11` passed, `2` warnings (root Dockerfile & SAST), **`35/35` real `pytest` unit tests passed** |
| **JavaDocAI** *(Failure Test)* | `Manya1810/JavaDocAI` | Python | Committed an intentional broken Python file (`SyntaxError`). GitHub Actions `code-quality / sast` turned **Red (Failed)** and blocked `docker-push`, `deploy`, and `dast-scan`. DevBoard caught **`1 failed`** (`py_compile`) and AI Board Audit switched `JavaDocAI` to **`CRITICAL (Risk 80/100)`**. |
| **WildBot** | `Manya1810/WildBot` | Python | `10/11` passed, `1` warning (`0` test files in repo) |
| **MADAPPS** *(Third-Party Repo)* | `RumjhumGarg/MADAPPS` | Java / Android | `11/11` passed, `6/6` JUnit test suites detected via DevBoard Universal Runner |

### Level 5: AI SRE Copilot & API Smoke Testing
- Tested `/ai/analyze-log` against Kubernetes `OOMKilled` logs, SonarQube CWE-89, PostgreSQL pool exhaustion, Trivy CVEs, Gitleaks leaks, OWASP ZAP headers, and `JavaDocAI` Python `py_compile` logs—verifying accurate severity, CLI fix commands, code patches, and 1-click task creation.
- Tested `/ai/board-summary` across single projects and `project_id=all`.
- Verified live HTTP APIs (`/health`, `/projects`, `/tasks`, `/search?q=enhance+ui`, `/analytics/metrics`) against Docker Compose containers.

### Level 6: End-to-End UI Functional Checks
- Verified multi-project filter pills and cards on Dashboard (`/`).
- Verified cross-project Search Bar (`Ctrl + K`) locating task `#144 enhance ui` inside `JavaDocAI` and opening its modal directly.
- Verified Weekly Deadline Notifications showing only tasks due within the next 7 days.
- Verified drag-and-drop persistence across browser refreshes.

---

## 🤖 5. Where AI Is Used & ☸️ Kubernetes Summary

### Where AI Is Used
1. **Log Root Cause Analysis (RCA):** Diagnoses container, CI/CD, database, security, and Python/Go errors and suggests fixes + patches.
2. **AI DevOps IaC Generator:** Creates Kubernetes YAML, Prometheus `ServiceMonitor`, Trivy CI workflows, and PostgreSQL backup scripts from prompts and saves them as tasks.
3. **Board Health & Risk Audit:** Combines task bottlenecks + live 11-stage CI/CD failures into a `0–100` Risk Score (`EXCELLENT`, `STABLE`, `AT_RISK`, `CRITICAL`).
4. **DevOps Chat Assistant:** Answers architecture, SAST/DAST, Docker, and Kubernetes questions.

### What Kubernetes (`k8s/`) Does Here
Kubernetes automates container recovery, scaling, and secure cluster access:
- **Self-Healing:** `livenessProbe` on `/health` restarts crashed backend pods automatically; `readinessProbe` (`pg_isready`) waits until PostgreSQL is ready.
- **Persistent Database:** `StatefulSet` keeps PostgreSQL data safe on storage volumes across restarts.
- **Auto-Scaling:** `frontend-hpa.yml` automatically scales UI pods from `1` to `5` replicas when CPU load rises.
- **RBAC Security:** `admin-role.yml` and `intern-role.yml` separate full administrator permissions from restricted intern permissions inside the `devboard` namespace.

---

## 📚 6. Literature Review (Academic Benchmark)

| # | Research Paper | Organization | Existing Work | What Is New in DevBoard |
|---|---|---|---|---|
| 1 | **AIOpsLab** (*MLSys 2025*, `arXiv:2501.06706`) | Microsoft, UIUC, UC Berkeley, IISc | Benchmarks AI agents on 48 injected microservice faults in a test bench. | Works in a **real CI/CD pipeline**, turning AI diagnosis directly into Kanban tasks. |
| 2 | **RCACopilot** (*EuroSys 2024*, `arXiv:2305.15778`) | Microsoft | Uses LLMs to predict cloud incident root causes for on-call teams. | Explanation is saved as a tracked task with priority, status, and deadline until Done. |
| 3 | **Root-Cause & Mitigation** (*ICSE 2023*, `arXiv:2301.03797`) | Microsoft | Evaluated GPT on 40,000+ incidents for mitigation advice. | Moves from **advice to action**: writes configs, adds board tasks, and scores sprint risk. |
| 4 | **HULA Agents** (*ICSE-SEIP 2025*, `arXiv:2411.12924`) | Atlassian (Jira), Monash | Human-in-the-loop LLM agents resolving software coding Jira issues. | Focuses on **DevOps operations**: builds, containers, security scans, and CI failures. |
| 5 | **Vexed by VEX Tools** (*2025*, `arXiv:2503.14388`) | KTH (Aqua, Docker, Snyk, Anchore) | Showed container vulnerability scanners give inconsistent, hard-to-read reports. | Explains scan outputs in plain language and turns findings into triage tasks. |
| 6 | **AI & Developer Productivity** (*2023*, `arXiv:2302.06590`) | Microsoft Research & GitHub | Developers using Copilot coded 55.8% faster. | Applies AI speed to **operations**: failure triage, security checks, and deployment. |

---

## ⚡ 7. How to Run & Use DevBoard

### Step 1: Start Docker Stack
```bash
# 1. Clone the repository
git clone https://github.com/Manya1810/devboard.git
cd devboard

# 2. Copy environment template
cp .env.example .env      # or: make setup

# 3. Build and run Postgres, Go Backend, and React Frontend
docker compose up -d --build
```

### Step 2: Optional — Run the Universal Multi-Repo CI/CD Daemon (Windows PowerShell)
```powershell
pwsh -File .\scripts\auto-pipeline-provisioner.ps1 -Watch
```
*(This watches DevBoard every 4 seconds so any GitHub URL you add in **Settings** automatically gets cloned, tested across all 11 checks, and updated in the UI.)*

### Step 3: Open in Browser
| Page / Service | URL |
|---|---|
| **Multi-Project Dashboard** | [http://localhost:8080/](http://localhost:8080/) |
| **Kanban Board & 11 CI/CD Checks** | [http://localhost:8080/projects/1](http://localhost:8080/projects/1) |
| **Data Analytics & Testing Graphs** | [http://localhost:8080/analytics](http://localhost:8080/analytics) |
| **AI DevOps Copilot** | [http://localhost:8080/ai-copilot](http://localhost:8080/ai-copilot) |
| **11-Slide Presentation Deck** | [http://localhost:8080/presentation](http://localhost:8080/presentation) |
| **Backend Health API** | [http://localhost:8081/health](http://localhost:8081/health) |

### Stop the App
```bash
docker compose down      # Stop containers (keeps database data)
docker compose down -v   # Stop and reset database to fresh seed data
```

---

## 🎯 8. Use Cases & Future Goals

### Key Use Cases
1. **Instant Crash Debugging:** Paste Kubernetes `CrashLoopBackOff`, Python `SyntaxError`, or PostgreSQL connection errors into AI Copilot to get root cause + CLI fix + a Kanban task in 1 click.
2. **Shift-Left Security Gate:** Automatically block broken code, syntax errors, and failing tests before Docker images build or deploy.
3. **Multi-Repo Student/Team Dashboard:** Connect multiple GitHub repositories (even from teammates' GitHub accounts) in Settings and track tasks, weekly deadlines, and 11 CI/CD checks in one dashboard.

### Future Roadmap
1. **Integrate Docker Scout:** Deep container vulnerability scanning, SBOM generation, and automatic base-image upgrade advice.
2. **Integrate Docker Model Runner:** Run local open-weight LLMs completely offline for AI RCA and config generation without relying on cloud APIs like Gemini.
3. **AI-Based Predictive DevOps:** Use historical logs, CI/CD failure rates, and runtime metrics to predict crashes and bottlenecks *before* code reaches production.
4. **GitHub Webhooks & OAuth Login:** Trigger pipeline scans instantaneously via webhooks and add role-based multi-user login.
