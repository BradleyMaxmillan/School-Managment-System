import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import AuthGuard from './components/AuthGuard';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ParentsPage from './pages/ParentsPage';
import StaffPage from './pages/StaffPage';
import StudentsPage from './pages/StudentsPage';
import TenantSelectPage from './pages/TenantSelectPage';
import TenantsPage from './pages/TenantsPage';

function App() {
  return (
    <Routes>
      <Route path="/tenant" element={<TenantSelectPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AuthGuard />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/staff" element={<StaffPage />} />
          <Route path="/parents" element={<ParentsPage />} />
          <Route path="/tenants" element={<TenantsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
