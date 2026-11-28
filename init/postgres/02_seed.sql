-- Seed data aligned with DevBoard AI DevOps Presentation (Manya, Rohit, Neeraz)
-- Project 1: DevBoard Core (AI DevOps Board)
-- Project 2: DevSecOps Pipeline & Infrastructure

INSERT INTO projects (id, name, description, owner_id) VALUES
    (1, 'DevBoard Core', 'AI-powered DevOps task board, Log RCA Copilot & Analytics', 1),
    (2, 'DevSecOps Pipeline', 'CI/CD pipeline, container security, DAST and cloud deployment', 1)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

INSERT INTO tasks (title, description, project_id, assignee_id, status, priority, due_date) VALUES
    ('Design the task schema', 'PostgreSQL database schema for tasks, projects and statuses', 1, 1, 'done', 'high', '2026-05-05'),
    ('Build the kanban board', 'Drag-and-drop 4-stage workflow: To Do, In Progress, Blocked, Done', 1, 1, 'done', 'high', '2026-06-18'),
    ('Implement AI Copilot RCA Engine', 'Automated log diagnosis and root cause analysis for container & CI failures', 1, 1, 'done', 'high', '2026-06-20'),
    ('Live Data Analytics & Velocity Graph', 'Real-time task velocity area graph, status distribution and system vitals', 1, 1, 'done', 'medium', '2026-06-22'),
    ('Interactive 11-Slide Presentation Mode', 'Embedded presentation deck with keyboard navigation and literature review', 1, 1, 'done', 'medium', '2026-06-25'),
    ('AI DevOps Generator for IaC', 'Auto-generate Kubernetes manifests, Dockerfile and remediation scripts', 1, 1, 'in_progress', 'high', '2026-06-28'),
    ('Board Health & Risk Score Audit', 'AI-driven bottleneck detection and delivery timeline prediction', 1, 1, 'in_progress', 'medium', '2026-06-30'),
    ('Add global command bar', 'Quick search and keyboard shortcuts palette (Ctrl+K)', 1, 1, 'done', 'low', NULL),
    ('GitHub Actions DevSecOps Pipeline', 'End-to-end CI/CD with SAST, code-tests, lint and go vet', 2, 1, 'done', 'high', '2026-06-10'),
    ('Secret Scanning with Gitleaks', 'Prevent leaked API tokens and hardcoded credentials in git history', 2, 1, 'done', 'high', '2026-06-12'),
    ('Trivy Container Vulnerability Scan', 'Scan backend & frontend Docker images for HIGH/CRITICAL CVEs', 2, 1, 'done', 'high', '2026-06-15'),
    ('Automate Hadolint Dockerfile Linting', 'Static analysis of Dockerfile best practices across microservices', 2, 1, 'done', 'medium', '2026-06-18'),
    ('Govulncheck & npm audit Security Audits', 'Automated dependency vulnerability audits for Go and Node packages', 2, 1, 'done', 'medium', '2026-06-20'),
    ('OWASP ZAP DAST Security Scan', 'Baseline dynamic application security testing on deployed web app', 2, 1, 'done', 'medium', '2026-06-22'),
    ('Docker Compose Multi-Service Deployment', 'Container orchestration with healthchecks for frontend, backend & postgres', 2, 1, 'done', 'high', '2026-06-24'),
    ('Future Goal: Integrate Docker Scout', 'Advanced container vulnerability analysis, SBOM generation and image monitoring', 2, 1, 'todo', 'high', '2026-07-15'),
    ('Future Goal: Docker Model Runner', 'Run local offline LLMs for log analysis without cloud API dependency', 2, 1, 'todo', 'high', '2026-07-20'),
    ('Future Goal: AI-Based Predictive DevOps', 'Predict production incidents using historical CI/CD logs and vitals', 2, 1, 'todo', 'medium', '2026-07-30');

-- Keep the projects sequence past the explicit ids we inserted.
SELECT setval('projects_id_seq', (SELECT MAX(id) FROM projects));
