import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectPage } from './pages/ProjectPage';
import { AiCopilotPage } from './pages/AiCopilotPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PresentationPage } from './pages/PresentationPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index                 element={<DashboardPage />} />
        <Route path="/projects/:id"  element={<ProjectPage />} />
        <Route path="/analytics"     element={<AnalyticsPage />} />
        <Route path="/ai-copilot"    element={<AiCopilotPage />} />
        <Route path="/presentation"  element={<PresentationPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
