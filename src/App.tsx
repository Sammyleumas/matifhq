import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { ToastHost } from './components/ui/StatusText';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { PublicStorefrontPage } from './pages/PublicStorefrontPage';
import { LegalCentrePage } from './pages/LegalCentrePage';
import { FounderPortalPage } from './pages/FounderPortalPage';

function AppShell() {
  const navigate = useNavigate();
  const { toast, dismissToast } = useWorkspace();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        navigate('/founder');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/legal" element={<LegalCentrePage />} />
        <Route path="/legal/:slug" element={<LegalCentrePage />} />
        <Route path="/founder" element={<FounderPortalPage />} />
        <Route path="/:slug" element={<PublicStorefrontPage />} />
      </Routes>
      {toast && (
        <ToastHost message={toast.message} tone={toast.tone} onDismiss={dismissToast} />
      )}
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </WorkspaceProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
