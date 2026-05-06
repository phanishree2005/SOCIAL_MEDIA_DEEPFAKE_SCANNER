import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Layout
import Sidebar from './components/layout/Sidebar';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ScanPage from './pages/scan/ScanPage';
import HistoryPage from './pages/history/HistoryPage';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import SimulationPage from './pages/simulation/SimulationPage';
import SocialPage from './pages/social/SocialPage';
import AlertsPage from './pages/alerts/AlertsPage';
import ModelsPage from './pages/models/ModelsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-primary)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
          <div className="spinner" style={{ width: '40px', height: '40px', borderWidth: '3px', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Initializing DeepShield AI...</p>
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

function AppLayout({ children }) {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />

      <Route path="/dashboard" element={
        <ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/scan" element={
        <ProtectedRoute><AppLayout><ScanPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/history" element={
        <ProtectedRoute><AppLayout><HistoryPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/analytics" element={
        <ProtectedRoute><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/simulation" element={
        <ProtectedRoute><AppLayout><SimulationPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/social" element={
        <ProtectedRoute><AppLayout><SocialPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/alerts" element={
        <ProtectedRoute><AppLayout><AlertsPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/models" element={
        <ProtectedRoute><AppLayout><ModelsPage /></AppLayout></ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
            },
            success: {
              iconTheme: { primary: 'var(--green)', secondary: 'var(--bg-secondary)' }
            },
            error: {
              iconTheme: { primary: 'var(--red)', secondary: 'var(--bg-secondary)' }
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
