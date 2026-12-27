import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { PreferencesProvider } from './context/PreferencesContext';
import { ArchitecturalFrame } from './components/ArchitecturalFrame';
import { FloatingDock } from './components/FloatingDock';
import { CommandPalette } from './components/CommandPalette';

import Home from './pages/Home';
import Writing from './pages/Writing';
import ArticleDetail from './pages/ArticleDetail';
import Media from './pages/Media';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import AISkillDetail from './pages/AISkillDetail';
import Lab from './pages/Lab';
import About from './pages/About';

const AppRoutes: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <ArchitecturalFrame>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/writing/:slug" element={<ArticleDetail />} />
          <Route path="/media" element={<Media />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/ai" element={<Navigate to="/projects" replace />} />
          <Route path="/ai/:id" element={<AISkillDetail />} />
          <Route path="/ai-detail/:id" element={<AISkillDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <FloatingDock />
      <CommandPalette />
    </ArchitecturalFrame>
  );
};

const App: React.FC = () => (
  <PreferencesProvider>
    <Router>
      <AppRoutes />
    </Router>
  </PreferencesProvider>
);

export default App;
