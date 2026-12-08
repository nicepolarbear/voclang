import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { HomePage } from './features/home/HomePage';
import { LeaderboardsPage } from './features/leaderboard/LeaderboardsPage';
import { InfoPage } from './features/info/InfoPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { NotificationsPage } from './features/notifications/NotificationsPage';
import { StatisticsPage } from './features/stats/StatisticsPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { EditProfilePage } from './features/profile/EditProfilePage';
import { AdvancedSearchPage } from './features/search/AdvancedSearchPage';
import { TestSessionPage } from './features/test/TestSessionPage';
import { CreateTestWizard } from './features/editor/CreateTestWizard';
import { WordEditorPage } from './features/editor/WordEditorPage';

const FULLSCREEN_PREFIXES = ['/search', '/test/', '/create', '/editor/'];

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }
  return <>{children}</>;
}

function AppShell() {
  const location = useLocation();
  const isFullscreen = FULLSCREEN_PREFIXES.some((prefix) =>
    location.pathname.startsWith(prefix),
  );

  return (
    <div id="main" className={isFullscreen ? 'main-fullscreen' : 'main-shell'}>
      {!isFullscreen && <Header />}
      <div
        id={isFullscreen ? undefined : 'mainMenuContent'}
        key={location.pathname}
        className="route-transition-enter"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/leaderboards" element={<LeaderboardsPage />} />
          <Route path="/info" element={<InfoPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="/search" element={<AdvancedSearchPage />} />
          <Route path="/test/:type/:listId" element={<TestSessionPage />} />
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreateTestWizard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/:listId"
            element={
              <ProtectedRoute>
                <WordEditorPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
