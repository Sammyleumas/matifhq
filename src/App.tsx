import React, { useEffect, useState, useCallback } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { ToastHost } from './components/ui/StatusText';
import { Preloader } from './components/ui/Preloader';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { PublicStorefrontPage } from './pages/PublicStorefrontPage';
import { LegalCentrePage } from './pages/LegalCentrePage';
import { FounderPortalPage } from './pages/FounderPortalPage';
import { MarketplacePage } from './pages/MarketplacePage';

function AppShell() {
  const navigate = useNavigate();
  const { toast, dismissToast } = useWorkspace();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        navigate('/founder-hq');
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
        <Route path="/dashboard" element={<DashboardPage initialTab="overview" />} />
        <Route path="/showcase" element={<DashboardPage initialTab="studio" />} />
        <Route path="/invoices/new" element={<DashboardPage initialTab="invoices" openNewInvoice />} />
        <Route path="/settings" element={<DashboardPage initialTab="settings" />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/store/preview" element={<PublicStorefrontPage />} />
        <Route path="/store/:slug" element={<PublicStorefrontPage />} />
        <Route path="/legal" element={<LegalCentrePage />} />
        <Route path="/legal/:slug" element={<LegalCentrePage />} />
        <Route path="/founder-hq" element={<FounderPortalPage />} />
        <Route path="/admin" element={<Navigate to="/founder-hq" replace />} />
        <Route path="/founder" element={<Navigate to="/founder-hq" replace />} />
        <Route path="/:slug" element={<PublicStorefrontPage />} />
      </Routes>
      {toast && (
        <ToastHost message={toast.message} tone={toast.tone} onDismiss={dismissToast} />
      )}
    </>
  );
}

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const handlePreloaderComplete = useCallback(() => setShowPreloader(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
          <AnimatePresence>
            {showPreloader && <Preloader onComplete={handlePreloaderComplete} />}
          </AnimatePresence>
        </WorkspaceProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
