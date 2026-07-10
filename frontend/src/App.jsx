import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import LiveDashboard from './pages/LiveDashboard';
import AdminLiveDashboard from './pages/AdminLiveDashboard';
import UploadPhoto from './pages/UploadPhoto';
import AdminDashboard from './pages/AdminDashboard';
import UsersPage from './pages/UsersPage';
import SidebarLayout from './components/SidebarLayout';

const ProtectedAdminRoute = ({ children }) => {
  const role = sessionStorage.getItem('userRole');
  if (role !== 'admin') {
    return <Navigate to="/live" replace />;
  }
  return children;
};

// Route that shows different "live" page depending on role
const SmartLiveRoute = () => {
  const role = sessionStorage.getItem('userRole');
  const content = role === 'admin' ? <AdminLiveDashboard /> : <LiveDashboard />;
  return <SidebarLayout>{content}</SidebarLayout>;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        
        {/* Rutas que usan el SidebarLayout */}
        {/* /live is smart: admin sees monitoring center, public sees their own camera */}
        <Route path="/live" element={<SmartLiveRoute />} />
        <Route path="/upload" element={<SidebarLayout><UploadPhoto /></SidebarLayout>} />
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        } />
        <Route path="/users-admin" element={
          <ProtectedAdminRoute>
            <SidebarLayout><UsersPage /></SidebarLayout>
          </ProtectedAdminRoute>
        } />
        
        {/* Redirigir la antigua ruta /user a /live */}
        <Route path="/user" element={<Navigate to="/live" replace />} />
      </Routes>
    </Router>
  );
}

export default App;