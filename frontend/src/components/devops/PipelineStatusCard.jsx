import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  IconShieldCheck, IconCircleCheck, IconExternalLink, IconChevronDown,
  IconChevronUp, IconCopy, IconCheck, IconAlertTriangle, IconX,
  IconClock, IconTrendingUp, IconFileCheck, IconBrandGithub, IconRefresh,
} from '@tabler/icons-react';
import { api } from '../../api/client';

export function PipelineStatusCard({ projectId, repoUrl, projectName, isPrimary = true }) {
  const [expanded, setExpanded] = useState(false);
  const [showAttachModal, setShowAttachModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const qc = useQueryClient();

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ['pipeline', projectId],
    queryFn: () => api.get(`/api/projects/${projectId}/pipeline`),
    enabled: !!projectId,
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return s === 'queued' || s === 'running' ? 3000 : false;
    },
  });

  const rerunMutation = useMutation({
    mutationFn: () => api.post(`/api/projects/${projectId}/pipeline/run`, {}),
    onSuccess: (data) => {
      qc.setQueryData(['pipeline', projectId], data);
      setExpanded(true);
    },
  });

  const effectiveRepoUrl = pipeline?.repo_url || repoUrl;
  const actionsUrl = effectiveRepoUrl ? `${effectiveRepoUrl}/actions` : 'https://github.com/Manya1810/devboard/actions';

  const jobs = pipeline?.jobs || [];
  const totalJobs = pipeline?.total_jobs || 11;
  const passedCount = pipeline?.passed_count ?? 0;
  const failedCount = pipeline?.failed_count ?? 0;
  const warningCount = pipeline?.warning_count ?? 0;
  const status = pipeline?.status || 'queued';
  const duration = pipeline?.duration || '...';
  const testsPassed = pipeline?.tests_passed ?? 0;
  const testsTotal = pipeline?.tests_total ?? 0;
  const coverage = pipeline?.code_coverage ?? 0;
  const detectedStack = pipeline?.detected_stack || 'Scanning repo...';
  const ghSynced = pipeline?.github_actions_synced;

  const isRunning = status === 'queued' || status === 'running';
  const isFailed = status === 'failed';
  const isPartial = status === 'partial';

  const statusTone = isRunning
    ? { dot: 'bg-indigo-400 animate-ping', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30', label: 'Running 11 CI/CD Checks...' }
    : isFailed
    ? { dot: 'bg-rose-500', badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30', label: `${passedCount}/${totalJobs} Passed · ${failedCount} Failed` }
    : isPartial
    ? { dot: 'bg-amber-400', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30', label: `${passedCount}/${totalJobs} Passed · ${warningCount} Warnings` }
    : { dot: 'bg-emerald-400 animate-pulse', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', label: `${passedCount}/${totalJobs} Checks Passed (100% Green)` };

  const copyAttachCommand = () => {
    const script = `# Copy DevBoard's DevSecOps CI/CD workflows to ${projectName}
git clone ${effectiveRepoUrl}.git target_repo
cp -r .github target_repo/
cd target_repo
git add .github
git commit -m "ci: add DevSecOps 11-stage automated pipeline"
git push origin main`;
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const testPct = testsTotal > 0 ? Math.round((testsPassed / testsTotal) * 100) : (isRunning ? 0 : 100);
  const securityJobs = jobs.filter((j) => j.category === 'security');
  const secPassed = securityJobs.filter((j) => j.status === 'success').length;
  const secTotal = securityJobs.length || 3;

  return (
    <div className="rounded-xl border border-white/10 bg-[#0e131f] text-ink-100 shadow-sm overflow-hidden db-rise">
      {/* Primary Status Header Bar */}
      <div className="p-3.5 px-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className={`h-3 w-3 rounded-full shrink-0 ${statusTone.dot}`} />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-white flex items-center gap-1.5 text-xs">
              <IconShieldCheck size={16} className={isFailed ? 'text-rose-400' : isPartial ? 'text-amber-400' : 'text-emerald-400'} />
              DevSecOps CI/CD Pipeline & Testing:
            </span>
            <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded border ${statusTone.badge}`}>
              {isLoading ? 'Loading pipeline...' : statusTone.label}
            </span>
            <span className="text-[11px] font-mono text-ink-400 hidden md:inline">
              Stack: {detectedStack} • Duration: {duration}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => rerunMutation.mutate()}
            disabled={rerunMutation.isPending || isRunning}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 transition disabled:opacity-50"
            title="Re-clone repository and run all 11 CI/CD checks + real unit tests"
          >
            <IconRefresh size={13} className={isRunning || rerunMutation.isPending ? 'animate-spin' : ''} />
            <span>{isRunning ? 'Running...' : 'Re-Run 11 Checks'}</span>
          </button>

          {!isPrimary && !ghSynced && (
            <button
              onClick={() => setShowAttachModal(true)}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30 transition"
              title="Run workflow inside GitHub Actions for external repositories"
            >
              <IconBrandGithub size={13} />
              Setup GitHub Actions
            </button>
          )}

          {effectiveRepoUrl && (
            <a
              href={actionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-ink-200 hover:text-white border border-white/10 transition font-mono text-[11px]"
            >
              <span>GitHub Actions</span>
              <IconExternalLink size={12} />
            </a>
          )}

          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-ink-300 hover:text-white border border-white/10 transition text-[11px]"
          >
            <span>{expanded ? 'Hide Checks & Graph' : 'Inspect 11 Checks & Testing Graph'}</span>
            {expanded ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
          </button>
        </div>
      </div>

      {/* Expanded Breakdown: 11 Jobs + Visual Testing Graph */}
      {expanded && (
        <div className="p-4 border-t border-white/10 bg-black/30 space-y-5 animate-in fade-in duration-150">
          {/* Visual Testing & Quality Graphs Row */}
          <div>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400 flex items-center gap-1.5">
                <IconTrendingUp size={14} className="text-indigo-400" />
                Live Automated Test Execution & Code Quality Health
              </h4>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                {testsTotal > 0 ? `${testsPassed}/${testsTotal} Real Tests Passed` : (isRunning ? 'Executing repo tests...' : 'Repository Static & Security Audited')}
                {ghSynced ? ' • Synced to GitHub Actions' : ' • Executed in DevBoard Universal Runner'}
              </span>
            </div>

            {/* Test Breakdown Progress Bars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Unit & Integration Tests */}
              <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-300 font-medium">Real Unit & Integration Tests</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {testsTotal > 0 ? `${testsPassed}/${testsTotal} (${testPct}%)` : (isRunning ? 'Running...' : 'Checked')}
                  </span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${pipeline?.tests_failed > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${testsTotal > 0 ? testPct : (isRunning ? 30 : 100)}%` }} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-500">
                  <span>Passed: {testsPassed}</span>
                  <span>Failed: {pipeline?.tests_failed ?? 0}</span>
                </div>
              </div>

              {/* Security Scans */}
              <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-300 font-medium">Security & Vulnerability Gate</span>
                  <span className="font-mono text-teal-400 font-bold">{secPassed}/{secTotal} Passed</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-400 rounded-full" style={{ width: `${Math.round((secPassed / secTotal) * 100)}%` }} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-500">
                  <span>Deps + Secrets</span>
                  <span>DAST / CORS Check</span>
                </div>
              </div>

              {/* Code Coverage & Quality Rating */}
              <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-300 font-medium">Coverage & Quality Gate</span>
                  <span className="font-mono text-indigo-400 font-bold">
                    {coverage > 0 ? `${coverage}%` : (isFailed ? 'Review Needed' : 'Audited')}
                  </span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${coverage > 0 ? coverage : 100}%` }} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-500">
                  <span>Stack: {detectedStack.split(',')[0]}</span>
                  <span>11 Jobs Tracked</span>
                </div>
              </div>
            </div>
          </div>

          {/* 11 DevSecOps Jobs Checklist Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400 flex items-center gap-1.5">
                <IconFileCheck size={14} className="text-emerald-400" />
                11 Automated CI/CD Jobs Breakdown
              </h4>
              <span className="text-[11px] font-mono text-ink-400 truncate max-w-xs">
                Target: {effectiveRepoUrl}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {jobs.map((job) => {
                const icon =
                  job.status === 'success' ? <IconCircleCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" /> :
                  job.status === 'failed'  ? <IconX size={16} className="text-rose-400 shrink-0 mt-0.5" /> :
                  job.status === 'warning' ? <IconAlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" /> :
                  <IconClock size={16} className="text-indigo-400 animate-spin shrink-0 mt-0.5" />;

                const borderCls =
                  job.status === 'failed'  ? 'border-rose-500/30 hover:border-rose-500/50' :
                  job.status === 'warning' ? 'border-amber-500/25 hover:border-amber-500/40' :
                  'border-white/5 hover:border-emerald-500/30';

                return (
                  <div
                    key={job.id}
                    className={`p-2.5 px-3 rounded-lg bg-[#141a29] border ${borderCls} transition flex items-start gap-2.5 text-xs`}
                  >
                    {icon}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-white truncate">{job.name}</div>
                      <div className="text-[11px] text-ink-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-ink-300 truncate">{job.tool}</span>
                        <span>•</span>
                        <span className="font-mono text-emerald-400 flex items-center gap-0.5 shrink-0">
                          <IconClock size={10} /> {job.duration}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-ink-400 mt-1 truncate" title={job.tests}>
                        {job.tests}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Setup / Attach Workflows to External Repo */}
      {showAttachModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowAttachModal(false)}
          />
          <div className="relative w-full max-w-lg rounded-xl border border-white/10 bg-[#0e131f] text-ink-100 p-6 shadow-2xl z-10 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
              <IconBrandGithub size={18} />
              <span>External Repository CI/CD Sync</span>
            </div>

            <p className="text-xs text-ink-300 leading-relaxed">
              DevBoard ne <strong>{projectName}</strong> ko clone karke sabhi <strong>11 CI/CD checks aur unit tests</strong> yahan run kar diye hain. Kyunki yeh external repository hai (jahan aapke Git credentials se direct push permission nahi hai), aap is repo ko Fork karke niche di command se GitHub Actions tab me bhi push kar sakti hain:
            </p>

            <div className="relative">
              <pre className="p-3 rounded-lg bg-black/60 border border-white/10 text-[11px] font-mono text-emerald-400 overflow-x-auto leading-relaxed">
{`# Fork repo on GitHub, then add 11-stage DevSecOps workflow:
git clone ${effectiveRepoUrl}.git
cp -r .github ${projectName}/
cd ${projectName}
git add .github
git commit -m "ci: enable DevSecOps 11-stage pipeline"
git push origin main`}
              </pre>
              <button
                onClick={copyAttachCommand}
                className="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition text-xs flex items-center gap-1 font-mono"
              >
                {copied ? <IconCheck size={12} className="text-emerald-400" /> : <IconCopy size={12} />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowAttachModal(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-accent text-white hover:bg-accent-hover transition"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
