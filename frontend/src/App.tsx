import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RoleSwitcher } from './components/RoleSwitcher';
import { ChallengeWizardModal } from './components/ChallengeWizardModal';
import { LandingPage } from './pages/LandingPage';
import { GovernmentDashboard } from './pages/GovernmentDashboard';
import { UniversityDashboard } from './pages/UniversityDashboard';
import { IndustryDashboard } from './pages/IndustryDashboard';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AIEvaluationPage } from './pages/AIEvaluationPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { AuthProvider, useAuth, Role, ROLE_HOME } from './context/AuthContext';

interface NavItem {
  path: string;
  label: string;
}

const roleNav: Record<Role, NavItem[]> = {
  CITIZEN: [
    { path: '/', label: 'Home' },
    { path: '/report', label: 'Report Problem' },
    { path: '/challenges', label: 'Challenges' },
  ],
  GOVERNMENT: [
    { path: '/', label: 'Home' },
    { path: '/government', label: 'Government Ops' },
    { path: '/analytics', label: 'Analytics' },
    { path: '/ai-evaluation', label: 'AI Evaluation' },
  ],
  UNIVERSITY: [
    { path: '/', label: 'Home' },
    { path: '/university', label: 'University' },
  ],
  INDUSTRY: [
    { path: '/', label: 'Home' },
    { path: '/industry', label: 'Industry' },
  ],
};

const PUBLIC_PAGES = ['/', '/report', '/challenges'];

function isAllowedPath(pathname: string, role: Role): boolean {
  if (pathname.startsWith('/project/')) return true;
  const allowed = roleNav[role].map((n) => n.path);
  return allowed.some((a) => pathname === a) || PUBLIC_PAGES.some((p) => pathname === p);
}

function RequireRole({ children }: { children: React.ReactNode }) {
  const { role } = useAuth();
  const location = useLocation();
  if (!isAllowedPath(location.pathname, role)) {
    return <Navigate to={ROLE_HOME[role]} replace />;
  }
  return <>{children}</>;
}

function AppShell() {
  const { role, switching, switchRole } = useAuth();
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = roleNav[role];

  const handleRoleSelect = async (nextRole: Role) => {
    await switchRole(nextRole);
    navigate(ROLE_HOME[nextRole]);
  };

  useEffect(() => {
    if (!localStorage.getItem('solvesphere_token')) {
      switchRole('CITIZEN');
    }
  }, [switchRole]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="min-h-screen flex flex-col bg-gov-gray-100">
        <Header />
        <RoleSwitcher
          currentRole={role}
          onSelectRole={handleRoleSelect}
          disabled={switching}
        />

        <nav className="gov-nav" role="navigation" aria-label="Main navigation">
          <div className="gov-nav-inner overflow-x-auto">
            <ul className="flex flex-wrap gap-1" role="menubar">
              {navItems.map((item) => (
                <li key={item.path} role="none">
                  <NavLink
                    to={item.path}
                    role="menuitem"
                    className={({ isActive: active }) => `gov-nav-link ${active ? 'active' : ''}`}
                    aria-current={location.pathname === item.path ? 'page' : undefined}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <main id="main-content" className="flex-1" role="main" tabIndex={-1}>
          <Routes>
            <Route
              path="/"
              element={
                <RequireRole>
                  <LandingPage onOpenWizard={() => setIsWizardOpen(true)} />
                </RequireRole>
              }
            />
            <Route
              path="/report"
              element={
                <RequireRole>
                  <LandingPage onOpenWizard={() => setIsWizardOpen(true)} />
                </RequireRole>
              }
            />
            <Route
              path="/challenges"
              element={
                <RequireRole>
                  <div className="gov-container"><LandingPage onOpenWizard={() => setIsWizardOpen(true)} /></div>
                </RequireRole>
              }
            />
            <Route
              path="/government"
              element={
                <RequireRole>
                  <GovernmentDashboard />
                </RequireRole>
              }
            />
            <Route
              path="/university"
              element={
                <RequireRole>
                  <UniversityDashboard />
                </RequireRole>
              }
            />
            <Route
              path="/industry"
              element={
                <RequireRole>
                  <IndustryDashboard />
                </RequireRole>
              }
            />
            <Route
              path="/analytics"
              element={
                <RequireRole>
                  <AnalyticsPage />
                </RequireRole>
              }
            />
            <Route
              path="/ai-evaluation"
              element={
                <RequireRole>
                  <AIEvaluationPage />
                </RequireRole>
              }
            />
            <Route path="/project/:id" element={<ProjectWorkspacePage />} />
            <Route path="*" element={<Navigate to={ROLE_HOME[role]} replace />} />
          </Routes>
        </main>

        <Footer />

        <ChallengeWizardModal
          isOpen={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onSuccess={() => {}}
        />
      </div>
    </>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;