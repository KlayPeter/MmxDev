import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { PreferencesProvider } from './context/PreferencesContext';
import { ToastProvider } from './context/ToastContext';
import { ArchitecturalFrame } from './components/ArchitecturalFrame';
import { FloatingDock } from './components/FloatingDock';
import { CommandPalette } from './components/CommandPalette';
import { ToastHost } from './components/ToastHost';

// Home stays eagerly bundled for instant initial paint; secondary routes load lazily on demand.
import Home from './pages/Home';

const Writing = lazy(() => import('./pages/Writing'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const Media = lazy(() => import('./pages/Media'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const AISkillDetail = lazy(() => import('./pages/AISkillDetail'));
const Lab = lazy(() => import('./pages/Lab'));
const Radar = lazy(() => import('./pages/Radar'));
const About = lazy(() => import('./pages/About'));

const PageSkeleton: React.FC = () => (
  <div className="pt-12 pb-20 space-y-6 animate-pulse" aria-label="页面加载中">
    <div className="space-y-3 pb-6 hairline-dashed-b">
      <div className="h-7 w-40 rounded-lg bg-[var(--gray-3)]" />
      <div className="h-4 w-3/4 max-w-md rounded bg-[var(--gray-3)]" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="h-28 rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)]" />
      <div className="h-28 rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)]" />
    </div>
    <div className="h-40 rounded-2xl border border-[var(--gray-4)] bg-[var(--surface-1)]" />
  </div>
);

const AppRoutes: React.FC = () => {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <ArchitecturalFrame>
      <main className="flex-1">
        <motion.div
          key={pathname}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/writing" element={<Writing />} />
              <Route path="/writing/:slug" element={<ArticleDetail />} />
              <Route path="/media" element={<Media />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="/lab" element={<Lab />} />
              <Route path="/radar" element={<Radar />} />
              <Route path="/ai" element={<Navigate to="/projects" replace />} />
              <Route path="/ai/:id" element={<AISkillDetail />} />
              <Route path="/ai-detail/:id" element={<AISkillDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </motion.div>
      </main>
      <ToastHost />
      <FloatingDock />
      <CommandPalette />
    </ArchitecturalFrame>
  );
};

const App: React.FC = () => (
  <PreferencesProvider>
    <ToastProvider>
      <Router>
        <AppRoutes />
      </Router>
    </ToastProvider>
  </PreferencesProvider>
);

export default App;
