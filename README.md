# DevBoard — An AI-Powered DevOps Task Board & DevSecOps Intelligence Engine

> **Final Year Project Presentation**  
> **Presented by:** Manya • Rohit • Neeraz  
> **Platform Stack:** React 18 (Vite, Tailwind CSS) + Go 1.23 (Gin REST API) + PostgreSQL 16 + Docker & Kubernetes + GitHub Actions DevSecOps (11 Jobs)

---

## 📌 Executive Summary & Motivation

### Why DevBoard?
1. **Tasks are scattered** — Work often lives across chat channels, messy notes, and people's heads. Nobody has real-time visibility into what is blocked.
2. **Failures are confusing** — When a Kubernetes pod crashes (`CrashLoopBackOff` / `OOMKilled Exit 137`) or a CI build breaks, engineers waste hours deciphering raw terminal logs.
3. **Releases are risky** — Manual builds and late security scans lead to critical surprises on release day.

**DevBoard puts the tasks, the CI/CD pipeline, and an AI DevOps SRE helper in one unified place.**

---

## 🖼️ System Architecture & Workflow

DevBoard connects an automated GitHub Actions DevSecOps pipeline with an interactive containerized web application:

```
Developer (git push)
   │
   ▼
GitHub Repository ──▶ GitHub Actions DevSecOps CI/CD Pipeline (11 Jobs)
                          ├── 1. Code Quality: SAST (SonarScanner & Hadolint)
                          ├── 2. Code Tests: Unit & Integration (Go test & Vitest)
                          ├── 3. Dependency Checks: Govulncheck & npm audit
                          ├── 4. Docker Checks (Backend): Hadolint Dockerfile best practices
                          ├── 5. Docker Checks (Frontend): Hadolint Dockerfile best practices
                          ├── 6. SonarQube: Automated Quality Gate & Maintainability Rating A
                          ├── 7. Secret Scanning: Gitleaks v8 (Prevent leaked API keys)
                          ├── 8. Docker Build & Push (Backend): Buildx image generation
                          ├── 9. Docker Build & Push (Frontend): Buildx image generation
                          ├── 10. Deploy: Kubernetes Staging deployment verification
                          └── 11. DAST Security Scan: OWASP ZAP Baseline Scanner
                                    │
                                    ▼ (All 11 Checks Green)
                          Docker Hub ──▶ Deployed Application (Docker Compose / Kubernetes)
                                               │
                                               ├── Frontend (React SPA @ :8080)
                                               ├── Backend (Go Gin REST API @ :8081)
                                               ├── Database (PostgreSQL 16 @ :5432)
                                               └── AI DevOps Intelligence Layer (RCA, IaC, Risk Audit)
```

---

## 🤖 Where is AI Used in DevBoard & How Was It Tested?

### 1. Where AI is Used:
1. **AI SRE Log Root Cause Analysis (RCA) Engine (`/ai-copilot`):**
   - Ingests raw container crash logs, Kubernetes events, and CI/CD failure traces.
   - Accurately identifies root cause, affected microservice, fault severity, and exact remediation instructions.
2. **AI DevOps IaC Generator:**
   - Auto-generates production-grade Kubernetes deployment manifests (`deployment.yaml`), Dockerfiles, and Terraform scripts directly from incident remediation plans.
3. **AI SRE Telemetry & Board Health Risk Scoring (`/analytics`):**
   - Continuously evaluates delivery risk score (0-100), backlog velocity, bottleneck density, and SRE vitals.
4. **AI DevOps Chat Assistant:**
   - Interactive conversational interface for SRE troubleshooting, Kubernetes debugging, and incident response.
5. **Automated Multi-Repo Pipeline Provisioner:**
   - Background daemon (`scripts/auto-pipeline-provisioner.ps1`) that automatically provisions and attaches the 11-stage DevSecOps pipeline to any newly added GitHub repository.

### 2. How Was AI Tested & Verified?
- **Scenario-Based Validation:** Tested against real-world DevOps failure scenarios:
  - *Kubernetes Pod CrashLoopBackOff (OOMKilled Exit 137)*: Verified AI diagnoses cgroup 128Mi exhaustion and outputs exact 512Mi YAML patch.
  - *SonarQube SAST Gate Failure*: Verified AI detects SQL injection vulnerability and generates parameterized query fix.
  - *PostgreSQL Connection Pool Exhaustion*: Verified AI detects idle connection leak and generates `max_connections` and timeout tune.
  - *Trivy Container CVE Alerts*: Verified AI extracts vulnerable packages and suggests safe base image digest.
  - *Gitleaks Leaked Secret Detection*: Verified AI flags hardcoded API tokens and generates `git filter-repo` / secret rotation commands.
  - *OWASP ZAP DAST Vulnerabilities*: Verified AI flags missing security headers (`X-Frame-Options`, `Content-Security-Policy`).
- **Integration Tests:** Verified backend AI endpoints (`/ai/analyze-log`, `/ai/generate-task`, `/ai/board-summary`, `/ai/chat`) respond with valid JSON schemas, correct HTTP 200 status codes, and instant 1-click Kanban task generation.

---

## ☸️ What is Kubernetes, How Did We Use It, and Why?

### What is Kubernetes?
**Kubernetes (K8s)** is an open-source container orchestration platform that automates the deployment, scaling, networking, and management of containerized applications.

### Why Did We Use Kubernetes?
1. **High Availability & Fault Tolerance:** If a backend or frontend container crashes, Kubernetes automatically restarts it (self-healing) with zero user downtime.
2. **Horizontal Scalability:** The application automatically scales pod replicas up or down based on traffic load using the Horizontal Pod Autoscaler (HPA).
3. **Rolling Updates:** New features and security patches deploy progressively without downtime; traffic only routes to healthy new pods.
4. **Declarative Infrastructure:** The entire production stack is defined as version-controlled code in `k8s/` YAML files.

### How Did We Implement Kubernetes in DevBoard?
All manifests reside in the `k8s/` directory:
- **`postgres-statefulset.yml`**: Deploys PostgreSQL 16 as a `StatefulSet` with `PersistentVolumeClaim` (PVC) ensuring database storage persists across restarts.
- **`postgres-init.yml`**: A Kubernetes `ConfigMap` containing `01_schema.sql` and `02_seed.sql` for automated database bootstrapping.
- **`backend-deployment.yml`**: Deploys the Go Gin REST API with container resource requests (`cpu: 100m`, `memory: 128Mi`), limits (`cpu: 500m`, `memory: 512Mi`), and automated `livenessProbe` / `readinessProbe` hitting `/health`.
- **`frontend-deployment.yml`**: Deploys the React SPA microservice with service reverse-proxying.
- **`hpa.yml`**: Defines the `HorizontalPodAutoscaler` targeting 70% CPU threshold for elastic scaling.
- **`ingress.yml` / `service.yml`**: Exposes the application to external traffic via ClusterIP and LoadBalancer services.

---

## 🚀 Core Platform Features

### 1. 📋 Kanban Task Board with Manual Task Management
- Four clear lifecycle stages: **To do ➔ In progress ➔ Blocked ➔ Done**.
- **Manual Task Creation**: Create tasks with custom title, description, priority, **due date (calendar picker)**, and **time estimate** (e.g. `2 days`, `4 hours`).
- **Expandable Task Details Modal**: Click any card to inspect full title, full description, change stage/priority, view AI root cause diagnosis if blocked, or delete task.

### 2. 🔔 Dynamic Weekly Deadline Notifications
- The **Notifications** drawer dynamically inspects all tasks across all projects and **only alerts for tasks with deadlines falling within the current week (next 7 days)**.
- Real-time countdowns (`Due today`, `2 days left`, `5 days left`) keep deliverables on schedule.

### 3. 🌐 Multi-Repository Management & Automated CI/CD Provisioning
- Connect multiple GitHub repositories (`devboard`, `skinsense-ai`, `JavaDocAI`, `WildBot`) directly in Workspace Settings or New Project modal.
- The background provisioner daemon automatically attaches the 11-stage DevSecOps pipeline to any added repository.
- Connected repositories appear dynamically in the sidebar with 1-click external navigation.

### 4. 📈 Live Telemetry & Testing Graphs (`/analytics`)
- **Automated Test Execution & Quality Graphs**: Displays test pass rate (100%), code coverage (86.4%), CI test duration (47s), and visual bar charts for Go API tests, React Vitest component tests, SonarQube SAST, and Trivy security scans.
- **Live Velocity Trend Area Graph**: Real-time time-series tracking task creation vs completion rate.
- **Status Distribution Donut Chart**: Hover-interactive proportions of Done, In Progress, Blocked, and Todo.
- **PostgreSQL & Go System Vitals**: Real-time connection pool (Active/Idle), concurrent goroutine workers, memory heap allocation, and gateway latency.

### 5. 🖥️ Interactive 11-Slide Project Presentation (`/presentation`)
- Built-in slide deck viewable directly in the web app or via `presentation.html`.
- Global keyboard navigation (`Space`, `ArrowRight`, `ArrowLeft`, `?` shortcuts palette, `Esc` dismiss).

---

## ⚡ How to Run

### Requirements
- **Docker** and **Docker Compose** (e.g. Docker Desktop on Windows, Mac, or Linux).

### Start the Stack with One Command
```bash
# 1. From the project root, launch all containers:
docker compose up -d --build

# 2. View container status:
docker compose ps
```

### Access URLs
| Service | URL | Description |
|---|---|---|
| **DevBoard UI** | [http://localhost:8080](http://localhost:8080) | React Frontend Dashboard & Kanban Board |
| **Data Analytics** | [http://localhost:8080/analytics](http://localhost:8080/analytics) | Live Testing Graphs, Sprint Velocity, System Vitals |
| **AI Copilot** | [http://localhost:8080/ai-copilot](http://localhost:8080/ai-copilot) | SRE Log Diagnostics & Task Generator |
| **Presentation** | [http://localhost:8080/presentation](http://localhost:8080/presentation) | 11-Slide Final Year Project Presentation |
| **Backend API** | [http://localhost:8081/health](http://localhost:8081/health) | Go Gin REST API Health Endpoint |
| **PostgreSQL** | `localhost:5432` | Postgres 16 Database (`devboard`/`devboard`) |

### Stop the Project
```bash
docker compose down
```

---

## 📚 Literature Review & Academic Benchmark

| # | Research Paper | Organization | Existing Work | DevBoard Innovation |
|---|---|---|---|---|
| 1 | **AIOpsLab** (*MLSys 2025*) | Microsoft, UIUC, UC Berkeley, IISc | Deploys microservices, injects faults, benchmarks AI agents (48 test problems). | Works in a **real production pipeline**, not a test bench. Diagnoses become actionable Kanban tasks. |
| 2 | **RCACopilot** (*EuroSys 2024*) | Microsoft | On-call system using LLMs to predict cloud incident root causes. | Explanations don't end in chat; they are saved with status, priority, and due dates until Done. |
| 3 | **Root-Cause & Mitigation** (*ICSE 2023*) | Microsoft | Large study of GPT on 40,000+ incidents for mitigation recommendations. | Goes from **advice to action**: auto-generates configs, creates tasks, and audits board bottlenecks. |
| 4 | **HULA Agents** (*ICSE-SEIP 2025*) | Atlassian (Jira), Monash | Human-in-the-loop LLM agents resolving coding Jira issues. | DevBoard focuses on **DevOps**: pipeline, build, security, and container failures. |
| 5 | **Vexed by VEX Tools** (*2025*) | KTH (Aqua, Docker, Snyk, Anchore) | Compared container vulnerability scanners (Trivy, Grype, Docker Scout). | Explains complex, inconsistent scanner outputs in plain language and creates triage tasks. |
| 6 | **AI & Developer Productivity** (*2023*) | Microsoft Research & GitHub | GitHub Copilot developers finished coding tasks 55.8% faster. | Applies AI acceleration to **operations**: failure triage, security scans, and deployment tracking. |

---

## 🔮 Future Roadmap
1. **Integrate Docker Scout** — Advanced container vulnerability analysis, SBOM generation, and continuous image security monitoring.
2. **Integration of Docker Model Runner** — Run local offline LLMs for incident diagnosis and task generation without relying on external cloud APIs.
3. **AI-Based Predictive DevOps** — Use historical logs, CI/CD telemetry, and system vitals to proactively predict production incidents before release.
