import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import RoleGuard from './components/RoleGuard';
import Sidebar from './components/Sidebar';
import EmergencyBanner from './components/EmergencyBanner';
import AIAssistant from './components/AIAssistant';
import SosFloatingButton from './components/SosFloatingButton';
import { WebSocketProvider } from './context/WebSocketContext';
import { NetworkProvider } from './context/NetworkContext';
import OfflineBanner from './components/OfflineBanner';
import OfflineDataManager from './components/OfflineDataManager';
import LoginPage from './pages/LoginPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import DisasterManagementPage from './pages/DisasterManagementPage';
import RescueTeamPage from './pages/RescueTeamPage';
import ResourceTrackerPage from './pages/ResourceTrackerPage';
import AlertCenterPage from './pages/AlertCenterPage';
import RescueOperationsPage from './pages/RescueOperationsPage';
import IncidentReportPage from './pages/IncidentReportPage';
import { routeConfig } from './config/routeConfig';
import { dashboardConfig } from './config/dashboardConfig';

const AppLayout = ({ children }) => {
  const { user } = useAuth();
  if (!user) return children;
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <EmergencyBanner />
        {children}
        <AIAssistant />
        <SosFloatingButton />
      </div>
    </div>
  );
};

// Inner app has access to both AuthContext and ThemeContext
const ThemedApp = () => {
  const { theme } = useTheme();

  return (
    <div data-theme={theme} style={{ minHeight: '100vh' }}>
      <BrowserRouter>
        <OfflineBanner />
        <OfflineDataManager />
        <AppLayout>
          <Routes>
            <Route path="/login" element={<ErrorBoundary><LoginPage /></ErrorBoundary>} />
            <Route path="/forgot-password" element={<ErrorBoundary><ForgotPasswordPage /></ErrorBoundary>} />
            <Route path="/reset-password" element={<ErrorBoundary><ResetPasswordPage /></ErrorBoundary>} />
            <Route path="/verify-otp" element={<ErrorBoundary><VerifyOtpPage /></ErrorBoundary>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Dynamic Routes from Config */}
            {routeConfig.map((route, idx) => (
              <Route key={idx} path={route.path} element={
                <RoleGuard allowedRoles={route.roles}>
                  <ErrorBoundary>
                    {route.component === 'DashboardRouter' ? <DashboardRouter /> : <LazyPage name={route.component} />}
                  </ErrorBoundary>
                </RoleGuard>
              } />
            ))}


            {/* Error Routes */}
            <Route path="/403" element={<ErrorBoundary><LazyPage name="ErrorPages" exportName="ForbiddenPage" /></ErrorBoundary>} />
            <Route path="/500" element={<ErrorBoundary><LazyPage name="ErrorPages" exportName="ServerErrorPage" /></ErrorBoundary>} />
            <Route path="*" element={<ErrorBoundary><LazyPage name="ErrorPages" exportName="NotFoundPage" /></ErrorBoundary>} />
          </Routes>
        </AppLayout>
      </BrowserRouter>

      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        theme={theme === 'dark' ? 'dark' : 'light'}
        toastClassName="alert-toast"
      />
    </div>
  );
};

// Simple lazy loader for new pages (avoids React.lazy issues with CRA)
const LazyPage = ({ name, exportName = 'default' }) => {
  const [Comp, setComp] = React.useState(null);
  React.useEffect(() => {
    import(`./pages/${name}`).then(m => setComp(() => m[exportName]));
  }, [name, exportName]);
  if (!Comp) return <div style={{ padding: 40, color: 'var(--text-secondary)' }}>Loading…</div>;
  return <Comp />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NetworkProvider>
          <WebSocketProvider>
            <ThemedApp />
          </WebSocketProvider>
        </NetworkProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const DashboardRouter = () => {
  const { user } = useAuth();
  const componentName = dashboardConfig[user?.role] || 'AdminDashboard';
  return <LazyPage name={componentName} />;
};

export default App;
