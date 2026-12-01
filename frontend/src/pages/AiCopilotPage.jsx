import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  IconSparkles, IconTerminal2, IconBug, IconCpu, IconAlertTriangle,
  IconCheck, IconCopy, IconSend, IconPlus, IconShieldCheck,
  IconRefresh, IconActivity, IconCircleCheck, IconFlame, IconFolder,
} from '@tabler/icons-react';
import { useAIAnalyzeLog, useAIGenerateTask, useAIBoardSummary, useAIChat } from '../hooks/useAi';
import { useProjects } from '../hooks/useTasks';
import { api } from '../api/client';
import { Button } from '../components/ui/Button';

const SAMPLE_LOGS = [
  {
    title: 'K8s Pod CrashLoopBackOff (OOM)',
    icon: '🚨',
    log: `2026-09-30T17:15:02.129Z [k8s-kubelet] Error: Container devboard-backend failed with exit code 137 (OOMKilled)
2026-09-30T17:15:04.450Z [k8s-kubelet] Warning: Back-off restarting failed container devboard-backend in pod devboard-backend-78b4f69f9-x5t2l
2026-09-30T17:15:05.102Z [k8s-kubelet] Reason: CrashLoopBackOff: memory limit 128Mi exceeded (cgroup out of memory)`,
  },
  {
    title: 'Python CI Syntax / Pytest Failure',
    icon: '🐍',
    log: `Run python -m compileall -q .
*** Error compiling './broken_test.py'...
  File "./broken_test.py", line 1
    def broken_ci_test(:
                       ^
SyntaxError: invalid syntax
Error: Process completed with exit code 1.`,
  },
  {
    title: 'SonarQube SAST Gate Failure',
    icon: '🛡️',
    log: `INFO: EXECUTION FAILURE
ERROR: QUALITY GATE STATUS: FAILED
ERROR: - Security Hotspots: 2 reviewed (0.0% required: 100%)
ERROR: - Vulnerability detected: CWE-89 (Improper Neutralization of Special Elements used in an SQL Command) in backend/main.go
ERROR: - Code Coverage on New Code: 62.4% (Required: >= 80.0%)`,
  },
  {
    title: 'PostgreSQL Pool Exhaustion',
    icon: '⚡',
    log: `2026-09-30T17:18:22Z [backend] ERROR: dial tcp 127.0.0.1:5432: connect: connection refused
2026-09-30T17:18:24Z [postgres] FATAL: remaining connection slots are reserved for non-replication superuser connections
2026-09-30T17:18:24Z [backend] HTTP 504 Gateway Timeout: pq: sorry, too many clients already`,
  },
  {
    title: 'Docker Build Dependency Conflict',
    icon: '🐳',
    log: `npm ERR! code ERESOLVE
npm ERR! ERESOLVE could not resolve dependency
npm ERR! While resolving: devboard-frontend@1.0.0
npm ERR! Found: react@18.3.1
npm ERR! Could not resolve dependency: peer react@"^19.0.0" from incompatible-plugin@2.0.0
npm ERR! Fix with --legacy-peer-deps or check conflicting packages.`,
  },
  {
    title: 'OWASP ZAP DAST Vulnerabilities',
    icon: '🔐',
    log: `FAIL-NEW: 2 FAIL-INPROG: 0 WARN-NEW: 3 WARN-INPROG: 0 INFO: 0 IGNORE: 0 PASS: 45
WARN: Anti-CSRF Tokens Check [40012] x 2 targets
WARN: Missing Anti-clickjacking X-Frame-Options Header [10020] on http://localhost:8080/
WARN: Content-Security-Policy (CSP) Header Not Set [10038] on http://localhost:8080/api/projects`,
  },
  {
    title: 'Trivy Container CVE Vulnerability Scan',
    icon: '🛡️',
    log: `2026-10-05T14:22:01Z [trivy] Target: trainwithshubham/devboard-backend:latest
Total: 3 (CRITICAL: 1, HIGH: 2)
┌──────────────┬────────────────┬──────────┬──────────────┬──────────────────┬───────────────────────────────────────┐
│   Library    │ Vulnerability  │ Severity │ Installed    │ Fixed Version    │ Title                                 │
├──────────────┼────────────────┼──────────┼──────────────┼──────────────────┼───────────────────────────────────────┤
│ libcrypto3   │ CVE-2026-4421  │ CRITICAL │ 3.1.2-r0     │ 3.1.4-r0         │ openssl: buffer overflow in AES-GCM   │
│ golang.org/x │ CVE-2026-2819  │ HIGH     │ v0.14.0      │ v0.17.0          │ golang/crypto: SSH remote auth bypass │
└──────────────┴────────────────┴──────────┴──────────────┴──────────────────┴───────────────────────────────────────┘
ERROR: Container vulnerability threshold breached. Build failed.`,
  },
  {
    title: 'Gitleaks Hardcoded Secret Detection',
    icon: '🔑',
    log: `2026-10-05T14:25:10Z [gitleaks] Scanning repository commits...
WARN: Leak detected in backend/main.go
RuleID: generic-api-key
Secret: devboard_sk_live_98a76b5c4d3e2f1a
File: backend/main.go
Line: 47
Commit: b8a7c29 "Add database fallback credential string"
ERROR: High severity secrets found in git commit history. Pipeline blocked.`,
  },
];

const PRESET_PROMPTS = [
  'Setup Prometheus and Grafana monitoring for Go backend',
  'Deploy Kubernetes Ingress with TLS and path routing',
  'Automate Trivy container security vulnerability scanning in CI',
  'Automate PostgreSQL daily backups with retention policy',
];

export function AiCopilotPage() {
  const [activeTab, setActiveTab] = useState('rca'); // 'rca' | 'generator' | 'audit' | 'chat'
  const { data: projData } = useProjects();
  const projects = projData?.projects || [];
  const [selectedProjectId, setSelectedProjectId] = useState(1);

  useEffect(() => {
    if (projects.length && !projects.some((p) => p.id === selectedProjectId)) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || {
    id: 1,
    name: 'DevBoard',
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="flex h-2 w-2 rounded-full bg-violet-500 animate-ping" />
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-violet-500 font-semibold">
              AI SRE & DevOps Intelligence
            </span>
          </div>
          <h1 className="text-[32px] font-bold tracking-tight text-ink-900 dark:text-white flex items-center gap-3">
            AI DevOps Copilot
            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 font-medium">
              v2.4 Multi-Project SRE
            </span>
          </h1>
          <p className="text-[14px] text-ink-600 dark:text-ink-400 mt-1">
            Automated Log Diagnosis, Root Cause Analysis (RCA), IaC Generator & Sprint Health Audit across ALL connected projects.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1 p-1 bg-ink-100/70 dark:bg-white/5 rounded-lg border border-ink-200/50 dark:border-white/10">
          <TabButton
            active={activeTab === 'rca'}
            onClick={() => setActiveTab('rca')}
            icon={IconBug}
            label="Log RCA & Fix"
          />
          <TabButton
            active={activeTab === 'generator'}
            onClick={() => setActiveTab('generator')}
            icon={IconSparkles}
            label="DevOps Generator"
          />
          <TabButton
            active={activeTab === 'audit'}
            onClick={() => setActiveTab('audit')}
            icon={IconActivity}
            label="Board Health Audit"
          />
          <TabButton
            active={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            icon={IconTerminal2}
            label="DevOps Chat / Viva"
          />
        </div>
      </header>

      {/* Global Project Target Selector */}
      <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 dark:bg-violet-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px]">
          <IconFolder size={16} className="text-violet-500 shrink-0" />
          <span className="font-medium text-ink-800 dark:text-ink-200">Active Target Project:</span>
          <div className="flex flex-wrap gap-1.5">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition ${
                  selectedProject.id === p.id
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-white/80 dark:bg-white/10 text-ink-700 dark:text-ink-300 hover:bg-violet-500/15'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <span className="text-[11px] font-mono text-ink-500 dark:text-ink-400">
          RCA tasks & health audit target: <strong className="text-violet-600 dark:text-violet-300">{selectedProject.name}</strong>
        </span>
      </div>

      {/* Main Tab Content */}
      <main>
        {activeTab === 'rca' && <RcaSection selectedProject={selectedProject} />}
        {activeTab === 'generator' && <GeneratorSection selectedProject={selectedProject} />}
        {activeTab === 'audit' && <BoardAuditSection selectedProject={selectedProject} />}
        {activeTab === 'chat' && <ChatSection />}
      </main>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all ${
        active
          ? 'bg-white dark:bg-[#252528] text-violet-600 dark:text-violet-300 shadow-sm border border-black/5 dark:border-white/10'
          : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-white'
      }`}
    >
      <Icon size={16} stroke={1.8} />
      <span>{label}</span>
    </button>
  );
}

// -------------------------------------------------------------
// TAB 1: LOG RCA & INCIDENT REMEDIATION
// -------------------------------------------------------------
function RcaSection({ selectedProject }) {
  const [logText, setLogText] = useState(SAMPLE_LOGS[0].log);
  const [copied, setCopied] = useState(false);
  const [taskCreated, setTaskCreated] = useState(false);
  const analyzeMutation = useAIAnalyzeLog();
  const generateTaskMutation = useAIGenerateTask(selectedProject.id);

  // Fetch real live 11-stage pipeline output for selected project
  const { data: pipeline } = useQuery({
    queryKey: ['pipeline', selectedProject.id],
    queryFn: () => api.get(`/api/projects/${selectedProject.id}/pipeline`),
    enabled: !!selectedProject?.id,
  });

  const buildPipelineLogText = (proj, pipe) => {
    if (!pipe) return '';
    const issues = (pipe.jobs || []).filter((j) => j.status === 'failed' || j.status === 'warning');
    const lines = [
      `[${proj.name}] Repo: ${pipe.repo_url || 'Local Workspace'}`,
      `[pipeline] Stack: ${pipe.detected_stack || 'Unknown'} | Status: ${pipe.status?.toUpperCase()} (${pipe.passed_count}/${pipe.total_jobs} passed, ${pipe.failed_count} failed, ${pipe.warning_count} warnings)`,
    ];
    if (issues.length > 0) {
      issues.forEach((j) => {
        lines.push(`[${j.status.toUpperCase()}] Job "${j.name}" (${j.tool}): ${j.tests}`);
      });
    } else {
      lines.push(`[INFO] All 11 DevSecOps checks passed cleanly (0 failures, ${pipe.tests_passed}/${pipe.tests_total} tests passed).`);
    }
    return lines.join('\n');
  };

  // Automatically load & diagnose the selected project's real pipeline logs when switching projects
  useEffect(() => {
    setTaskCreated(false);
    if (!pipeline) return;
    if (selectedProject.id === 1 && (pipeline.failed_count ?? 0) === 0 && (pipeline.warning_count ?? 0) === 0) {
      setLogText(SAMPLE_LOGS[0].log);
      analyzeMutation.reset();
      return;
    }
    const builtLog = buildPipelineLogText(selectedProject, pipeline);
    setLogText(builtLog);
    analyzeMutation.mutate({ log: builtLog, service: selectedProject.name });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject.id, pipeline?.project_id, pipeline?.updated_at]);

  const loadProjectPipelineLogs = () => {
    if (!pipeline) return;
    const builtLog = buildPipelineLogText(selectedProject, pipeline);
    setLogText(builtLog);
    setTaskCreated(false);
    analyzeMutation.mutate({ log: builtLog, service: selectedProject.name });
  };

  const handleAnalyze = () => {
    setTaskCreated(false);
    analyzeMutation.mutate({ log: logText, service: selectedProject.name || 'auto-detect' });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateTaskFromIncident = (taskHint) => {
    if (!taskHint) return;
    generateTaskMutation.mutate(
      {
        prompt: taskHint.title,
        project_id: selectedProject.id,
        auto_create: true,
      },
      {
        onSuccess: () => setTaskCreated(true),
      }
    );
  };

  const report = analyzeMutation.data;
  const issueCount = (pipeline?.failed_count ?? 0) + (pipeline?.warning_count ?? 0);

  return (
    <div className="space-y-6">
      {/* Input panel */}
      <div className="rounded-xl border border-ink-200/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 dark:text-rose-400">
              <IconBug size={18} stroke={2} />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-ink-900 dark:text-white">
                Log Root Cause Analysis (RCA) Engine — <span className="text-violet-500">{selectedProject.name}</span>
              </h2>
              <p className="text-[12px] text-ink-500 dark:text-ink-400">
                Load real CI/CD pipeline logs for {selectedProject.name} or paste any failure trace to diagnose & create tasks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {pipeline && (
              <Button
                variant="secondary"
                onClick={loadProjectPipelineLogs}
                className="text-[12px] border-violet-500/30 text-violet-600 dark:text-violet-300"
              >
                <IconSparkles size={15} />
                Diagnose {selectedProject.name} Pipeline ({issueCount > 0 ? `${issueCount} issues` : '11/11'})
              </Button>
            )}

            <Button
              variant="primary"
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending || !logText.trim()}
              className="bg-violet-600 hover:bg-violet-700 text-white border-0 shadow-md shadow-violet-500/20"
            >
              {analyzeMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <IconRefresh className="animate-spin" size={16} /> Analyzing Incident...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <IconSparkles size={16} /> Diagnose Incident
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Quick Sample Presets */}
        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 font-medium">
            1-Click Demo Scenarios:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_LOGS.map((sample) => (
              <button
                key={sample.title}
                onClick={() => setLogText(sample.log)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium
                  bg-ink-50 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-violet-500/10
                  text-ink-700 dark:text-ink-300 border border-ink-200/60 dark:border-white/10 transition-colors"
              >
                <span>{sample.icon}</span>
                <span>{sample.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Log Textarea */}
        <div className="relative">
          <textarea
            rows={6}
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            placeholder="Paste your error or deployment logs here..."
            className="w-full font-mono text-[12px] leading-relaxed p-3.5 rounded-lg border border-ink-200 dark:border-white/10
              bg-ink-900 text-emerald-300 placeholder-ink-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      {/* Analysis Output Result */}
      {report && (
        <div className="rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-50/50 to-white dark:from-violet-950/20 dark:to-[#1c1c1f] p-6 shadow-sm space-y-5 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 dark:border-white/10 pb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider ${
                  report.severity === 'CRITICAL'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                    : report.severity === 'HIGH'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                }`}
              >
                {report.severity} SEVERITY
              </span>
              <span className="text-[13px] font-medium text-ink-800 dark:text-ink-200">
                Category: <strong className="text-violet-600 dark:text-violet-400">{report.category}</strong>
              </span>
              <span className="text-[12px] text-ink-400">
                Component: <code className="font-mono text-ink-600 dark:text-ink-300">{report.affected_component}</code>
              </span>
            </div>

            <span className="text-[11px] font-mono text-ink-400">
              Analyzed via: {report.ai_model_used}
            </span>
          </div>

          <div>
            <h3 className="text-[14px] uppercase tracking-wider font-semibold text-ink-500 dark:text-ink-400 mb-1 flex items-center gap-1.5">
              <IconFlame size={15} className="text-rose-500" /> Root Cause Diagnosis
            </h3>
            <p className="text-[14px] leading-relaxed text-ink-900 dark:text-ink-100 bg-white/60 dark:bg-black/20 p-3.5 rounded-lg border border-ink-100 dark:border-white/5">
              {report.root_cause}
            </p>
          </div>

          <div>
            <h3 className="text-[14px] uppercase tracking-wider font-semibold text-ink-500 dark:text-ink-400 mb-1.5 flex items-center gap-1.5">
              <IconCheck size={15} className="text-emerald-500" /> Remediation Plan
            </h3>
            <div className="text-[13px] whitespace-pre-line text-ink-700 dark:text-ink-300 bg-white/60 dark:bg-black/20 p-3.5 rounded-lg border border-ink-100 dark:border-white/5">
              {report.suggested_fix}
            </div>
          </div>

          {report.remediation_command && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[12px] font-mono uppercase tracking-wider text-ink-400 flex items-center gap-1.5">
                  <IconTerminal2 size={14} /> Executable CLI Remediation:
                </span>
                <button
                  onClick={() => handleCopy(report.remediation_command)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <IconCopy size={13} /> {copied ? 'Copied!' : 'Copy commands'}
                </button>
              </div>
              <pre className="p-3 bg-ink-950 text-emerald-400 font-mono text-[12px] rounded-lg overflow-x-auto border border-white/10">
                <code>{report.remediation_command}</code>
              </pre>
            </div>
          )}

          {report.code_patch && (
            <div>
              <span className="text-[12px] font-mono uppercase tracking-wider text-ink-400 flex items-center gap-1.5 mb-1.5">
                <IconCpu size={14} /> Recommended Configuration Patch:
              </span>
              <pre className="p-3 bg-ink-950 text-sky-300 font-mono text-[12px] rounded-lg overflow-x-auto border border-white/10">
                <code>{report.code_patch}</code>
              </pre>
            </div>
          )}

          {report.suggested_task && (
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap border-t border-ink-100 dark:border-white/10">
              <div className="text-[13px] text-ink-600 dark:text-ink-400">
                Suggested Kanban Task ({selectedProject.name}):{' '}
                <strong className="text-ink-900 dark:text-white font-medium">{report.suggested_task.title}</strong>
              </div>
              <Button
                variant="secondary"
                onClick={() => handleCreateTaskFromIncident(report.suggested_task)}
                disabled={taskCreated || generateTaskMutation.isPending}
                className="bg-white dark:bg-white/10 text-violet-600 dark:text-violet-300"
              >
                {taskCreated ? (
                  <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <IconCircleCheck size={16} /> Added to {selectedProject.name}!
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <IconPlus size={16} /> Add Task to {selectedProject.name}
                  </span>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 2: DEVOPS TASK & IAC GENERATOR
// -------------------------------------------------------------
function GeneratorSection({ selectedProject }) {
  const [prompt, setPrompt] = useState(PRESET_PROMPTS[0]);
  const [autoCreate, setAutoCreate] = useState(true);
  const [copied, setCopied] = useState(false);
  const generateMutation = useAIGenerateTask(selectedProject.id);

  const handleGenerate = () => {
    generateMutation.mutate({
      prompt,
      project_id: selectedProject.id,
      auto_create: autoCreate,
    });
  };

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const result = generateMutation.data;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-ink-200/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <IconSparkles size={18} stroke={2} />
          </span>
          <div>
            <h2 className="text-[16px] font-semibold text-ink-900 dark:text-white">
              AI DevOps Workflow & Manifest Generator — <span className="text-violet-500">{selectedProject.name}</span>
            </h2>
            <p className="text-[12px] text-ink-500 dark:text-ink-400">
              Describe what pipeline or infrastructure {selectedProject.name} needs, and AI generates production-ready YAML/Bash and saves it.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 font-medium">
            Try popular DevOps workflows:
          </span>
          <div className="flex flex-wrap gap-2">
            {PRESET_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => setPrompt(p)}
                className="px-2.5 py-1 rounded-md text-[12px] font-medium bg-ink-50 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-violet-500/10
                  text-ink-700 dark:text-ink-300 border border-ink-200/60 dark:border-white/10 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Add Kubernetes HorizontalPodAutoscaler for Go service..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50/50 dark:bg-black/20
              text-[14px] text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            className="bg-violet-600 hover:bg-violet-700 text-white border-0 shadow-md shadow-violet-500/20 shrink-0"
          >
            {generateMutation.isPending ? 'Generating...' : 'Generate & Insert'}
          </Button>
        </div>

        <div className="flex items-center gap-2 pt-1 text-[13px] text-ink-600 dark:text-ink-400">
          <input
            type="checkbox"
            id="autoCreate"
            checked={autoCreate}
            onChange={(e) => setAutoCreate(e.target.checked)}
            className="rounded border-ink-300 text-violet-600 focus:ring-violet-500"
          />
          <label htmlFor="autoCreate" className="cursor-pointer">
            Automatically create task in <strong>{selectedProject.name}</strong> project database
          </label>
        </div>
      </div>

      {result && (
        <div className="rounded-xl border border-ink-200/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] p-6 shadow-sm space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
            <div>
              <h3 className="text-[17px] font-semibold text-ink-900 dark:text-white">
                {result.title}
              </h3>
              <p className="text-[13px] text-ink-500 dark:text-ink-400">
                {result.rationale}
              </p>
            </div>
            {result.auto_saved && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <IconCircleCheck size={14} /> Saved to {selectedProject.name}
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] font-mono uppercase tracking-wider text-ink-400">
                Generated Configuration ({result.code_type}):
              </span>
              <button
                onClick={() => handleCopy(result.snippet)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400 hover:underline"
              >
                <IconCopy size={13} /> {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>
            <pre className="p-4 bg-ink-950 text-sky-300 font-mono text-[12px] rounded-lg overflow-x-auto border border-white/10">
              <code>{result.snippet}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// TAB 3: BOARD HEALTH & RISK AUDIT
// -------------------------------------------------------------
function BoardAuditSection({ selectedProject }) {
  const [scopeAll, setScopeAll] = useState(false);
  const targetId = scopeAll ? 'all' : selectedProject.id;
  const { data: audit, refetch, isFetching } = useAIBoardSummary(targetId);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-ink-200/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <IconShieldCheck size={18} stroke={2} />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-ink-900 dark:text-white">
                Automated Sprint & CI/CD Health Audit —{' '}
                <span className="text-violet-500">{scopeAll ? 'All Projects Workspace' : selectedProject.name}</span>
              </h2>
              <p className="text-[12px] text-ink-500 dark:text-ink-400">
                Real-time assessment of sprint velocity, blocked tasks, and 11-stage CI/CD pipeline failures/warnings.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setScopeAll(!scopeAll)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition ${
                scopeAll
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-ink-50 dark:bg-white/5 text-ink-700 dark:text-ink-300 border-ink-200 dark:border-white/10'
              }`}
            >
              {scopeAll ? 'Scope: All Projects' : `Scope: ${selectedProject.name} (Switch to All)`}
            </button>

            <Button
              variant="secondary"
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-2"
            >
              <IconRefresh size={15} className={isFetching ? 'animate-spin' : ''} />
              Run Audit
            </Button>
          </div>
        </div>

        {audit ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-4 rounded-lg bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5">
                <div className="text-[11px] uppercase tracking-wider font-medium text-ink-400">
                  Health Status
                </div>
                <div className="text-[20px] font-bold mt-1 text-ink-900 dark:text-white flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${
                    audit.health_status === 'CRITICAL' ? 'bg-rose-500' :
                    audit.health_status === 'AT_RISK' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                  {audit.health_status}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5">
                <div className="text-[11px] uppercase tracking-wider font-medium text-ink-400">
                  Velocity Completion
                </div>
                <div className="text-[20px] font-bold mt-1 text-violet-600 dark:text-violet-400">
                  {audit.velocity_pct}%
                </div>
              </div>

              <div className="p-4 rounded-lg bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5">
                <div className="text-[11px] uppercase tracking-wider font-medium text-ink-400">
                  Blocked Items
                </div>
                <div className="text-[20px] font-bold mt-1 text-rose-500">
                  {audit.blocked_tasks}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5">
                <div className="text-[11px] uppercase tracking-wider font-medium text-ink-400">
                  Risk Index
                </div>
                <div className="text-[20px] font-bold mt-1 text-amber-500">
                  {audit.risk_score} / 100
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-violet-50/50 dark:bg-violet-950/20 border border-violet-500/20 text-[14px] text-ink-800 dark:text-ink-200">
              <strong className="text-violet-600 dark:text-violet-400 block mb-1">AI SRE Assessment:</strong>
              {audit.executive_summary}
            </div>

            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-ink-500 mb-2">
                Identified Sprint & Pipeline Bottlenecks
              </h3>
              <ul className="space-y-1.5 text-[13px] text-ink-700 dark:text-ink-300">
                {audit.bottlenecks?.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <IconAlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-ink-500 mb-2">
                Actionable DevOps Recommendations
              </h3>
              <ul className="space-y-1.5 text-[13px] text-ink-700 dark:text-ink-300">
                {audit.recommendations?.map((r, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <IconCheck size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-ink-400">Loading AI health telemetry...</div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// TAB 4: DEVOPS CONVERSATIONAL ASSISTANT & VIVA PREP
// -------------------------------------------------------------
function ChatSection() {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hello! I am your AI DevOps Copilot. Ask me anything about DevBoard's 3-tier architecture, Docker containers, Kubernetes manifests, SonarQube SAST, or OWASP ZAP DAST pipelines for your final year viva presentation!",
    },
  ]);
  const [input, setInput] = useState('');
  const chatMutation = useAIChat();

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInput('');

    chatMutation.mutate(
      { message: query },
      {
        onSuccess: (data) => {
          setMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
        },
      }
    );
  };

  const SUGGESTED_QUESTIONS = [
    'Explain the 3-tier DevBoard cloud architecture',
    'What is the difference between SAST (SonarQube) and DAST (OWASP ZAP)?',
    'How are Kubernetes manifests in k8s/ structured?',
    'What Docker Compose commands do I use in viva?',
  ];

  return (
    <div className="rounded-xl border border-ink-200/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2 border-b border-ink-100 dark:border-white/10 pb-3">
        <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
          <IconTerminal2 size={18} stroke={2} />
        </span>
        <div>
          <h2 className="text-[16px] font-semibold text-ink-900 dark:text-white">
            DevOps Viva & Architecture Assistant
          </h2>
          <p className="text-[12px] text-ink-500 dark:text-ink-400">
            Interactive AI chat to answer questions regarding microservices, containerization, and DevSecOps pipelines.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="text-[12px] px-2.5 py-1 rounded-md bg-ink-50 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-violet-500/10 text-ink-700 dark:text-ink-300 border border-ink-200/50 dark:border-white/10 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="h-80 overflow-y-auto space-y-3 p-4 rounded-lg bg-ink-50/50 dark:bg-black/20 border border-ink-100 dark:border-white/5">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3.5 rounded-xl text-[13px] leading-relaxed whitespace-pre-line ${
                m.sender === 'user'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-white dark:bg-[#252528] text-ink-800 dark:text-ink-200 border border-ink-100 dark:border-white/10 shadow-sm'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {chatMutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-[#252528] p-3 rounded-xl border border-ink-100 dark:border-white/10 text-[12px] text-ink-500 flex items-center gap-2">
              <IconRefresh className="animate-spin" size={14} /> AI is thinking...
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a DevOps question or viva concept..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-white/10 bg-white dark:bg-black/20 text-[14px] text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <Button
          type="submit"
          variant="primary"
          disabled={!input.trim() || chatMutation.isPending}
          className="bg-violet-600 hover:bg-violet-700 text-white"
        >
          <IconSend size={16} />
        </Button>
      </form>
    </div>
  );
}
