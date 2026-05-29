import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import DoctorsPage from './pages/admin/DoctorsPage';
import AdminPatientsPage from './pages/admin/AdminPatientsPage';
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

// Receptionist pages
import RecDashboard from './pages/receptionist/RecDashboard';
import RegisterPatient from './pages/receptionist/RegisterPatient';
import BedManagement from './pages/receptionist/BedManagement';
import BookAppointment from './pages/receptionist/BookAppointment';
import DischargeSummary from './pages/receptionist/DischargeSummary';

// Doctor pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorPatientsPage from './pages/doctor/DoctorPatientsPage';
import DoctorAiPage from './pages/doctor/DoctorAiPage';
import DoctorDischargePage from './pages/doctor/DoctorDischargePage';
import DoctorStatsPage from './pages/doctor/DoctorStatsPage';

const Admin = ({ children }) => <ProtectedRoute role="ADMIN">{children}</ProtectedRoute>;
const Doctor = ({ children }) => <ProtectedRoute role="DOCTOR">{children}</ProtectedRoute>;
const Rec = ({ children }) => <ProtectedRoute role="RECEPTIONIST">{children}</ProtectedRoute>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Auth */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin"              element={<Admin><AdminDashboard /></Admin>} />
          <Route path="/admin/doctors"      element={<Admin><DoctorsPage /></Admin>} />
          <Route path="/admin/patients"     element={<Admin><AdminPatientsPage /></Admin>} />
          <Route path="/admin/appointments" element={<Admin><AdminAppointmentsPage /></Admin>} />
          <Route path="/admin/settings"     element={<Admin><AdminSettingsPage /></Admin>} />

          {/* Receptionist */}
          <Route path="/receptionist"              element={<Rec><RecDashboard /></Rec>} />
          <Route path="/receptionist/register"     element={<Rec><RegisterPatient /></Rec>} />
          <Route path="/receptionist/beds"         element={<Rec><BedManagement /></Rec>} />
          <Route path="/receptionist/appointments" element={<Rec><BookAppointment /></Rec>} />
          <Route path="/receptionist/discharge"    element={<Rec><DischargeSummary /></Rec>} />

          {/* Doctor */}
          <Route path="/doctor"           element={<Doctor><DoctorDashboard /></Doctor>} />
          <Route path="/doctor/patients"  element={<Doctor><DoctorPatientsPage /></Doctor>} />
          <Route path="/doctor/ai"        element={<Doctor><DoctorAiPage /></Doctor>} />
          <Route path="/doctor/discharge" element={<Doctor><DoctorDischargePage /></Doctor>} />
          <Route path="/doctor/stats"     element={<Doctor><DoctorStatsPage /></Doctor>} />

          {/* Fallback */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
