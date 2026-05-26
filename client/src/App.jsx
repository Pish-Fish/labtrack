import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import Layout from './components/layout/Layout';
import LoadingScreen from './components/ui/LoadingScreen';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AssetsPage from './pages/AssetsPage';
import AssetCreate from './pages/AssetCreate';
import AssetDetail from './pages/AssetDetail';
import QRScanPage from './pages/QRScanPage';
import Maintenance from './pages/MaintenancePage';
import AuditPage from './pages/AuditPage';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-surface">
        <LoadingScreen message="Starting LabTrack…" />
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="assets/new" element={<AssetCreate />} />
            <Route path="assets/:id" element={<AssetDetail />} />
            <Route path="scan" element={<QRScanPage />} />
            <Route path="maintenance" element={<Maintenance />} />
            <Route path="audit" element={<AuditPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
