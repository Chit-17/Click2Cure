import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './store/AuthContext.js';
import ProtectedRoute from './components/ProtectedRoute.js';
import DashboardLayout from './layouts/DashboardLayout.js';

// Public Pages
import Home from './pages/Home.js';
import AboutUs from './pages/AboutUs.js';
import ContactUs from './pages/ContactUs.js';
import Login from './pages/Login.js';
import Signup from './pages/Signup.js';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard.js';
import DoctorsList from './pages/DoctorsList.js';
import ScheduleSessions from './pages/ScheduleSessions.js';
import AppointmentsLog from './pages/AppointmentsLog.js';
import PatientsLog from './pages/PatientsLog.js';
import AdminStaff from './pages/AdminStaff.js';
import AdminDepartments from './pages/AdminDepartments.js';
import AdminAuditLogs from './pages/AdminAuditLogs.js';
import WorkforceRoster from './pages/WorkforceRoster.js';
import EmployeePortal from './pages/EmployeePortal.js';

// Doctor Pages
import DoctorDashboard from './pages/DoctorDashboard.js';
import DoctorAppointments from './pages/DoctorAppointments.js';
import DoctorSchedule from './pages/DoctorSchedule.js';
import DoctorPatients from './pages/DoctorPatients.js';
import DoctorSettings from './pages/DoctorSettings.js';

// Support dashboards for non-physician roles
import ReceptionistDashboard from './pages/ReceptionistDashboard.js';
import NurseDashboard from './pages/NurseDashboard.js';
import PharmacistDashboard from './pages/PharmacistDashboard.js';
import LabTechDashboard from './pages/LabTechDashboard.js';

// Patient Pages
import PatientDashboard from './pages/PatientDashboard.js';
import PatientDoctors from './pages/PatientDoctors.js';
import PatientSchedule from './pages/PatientSchedule.js';
import PatientAppointments from './pages/PatientAppointments.js';
import PatientSettings from './pages/PatientSettings.js';

// Other HMS Role Pages
import PharmacistInventory from './pages/PharmacistInventory.js';
import PharmacistBilling from './pages/PharmacistBilling.js';
import LabRequests from './pages/LabRequests.js';
import NurseWards from './pages/NurseWards.js';
import EMRHistory from './pages/EMRHistory.js';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const LandingOrRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
        <div className="h-12 w-12 animate-spin rounded-full border-t-4 border-brand border-solid"></div>
      </div>
    );
  }

  if (user) {
    if (user.role === 'superadmin' || user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'doctor') return <Navigate to="/doctor" replace />;
    if (user.role === 'nurse') return <Navigate to="/nurse" replace />;
    if (user.role === 'receptionist') return <Navigate to="/receptionist" replace />;
    if (user.role === 'pharmacist') return <Navigate to="/pharmacist" replace />;
    if (user.role === 'labtech') return <Navigate to="/labtech" replace />;
    if (user.role === 'patient') return <Navigate to="/patient" replace />;
  }

  return <Home />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingOrRedirect />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Admin panel routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/doctors"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                  <DashboardLayout>
                    <DoctorsList />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/schedule"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                  <DashboardLayout>
                    <ScheduleSessions />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/appointments"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin', 'receptionist']}>
                  <DashboardLayout>
                    <AppointmentsLog />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/patients"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin', 'receptionist']}>
                  <DashboardLayout>
                    <PatientsLog />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/staff"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                  <DashboardLayout>
                    <AdminStaff />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <ProtectedRoute allowedRoles={['superadmin']}>
                  <DashboardLayout>
                    <AdminDepartments />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['superadmin']}>
                  <DashboardLayout>
                    <AdminAuditLogs />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/workforce"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                  <DashboardLayout>
                    <WorkforceRoster />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employee/portal"
              element={
                <ProtectedRoute allowedRoles={['doctor', 'nurse', 'receptionist', 'pharmacist', 'labtech']}>
                  <DashboardLayout>
                    <EmployeePortal />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Doctor panel routes */}
            <Route
              path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/appointments"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorAppointments />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/schedule"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorSchedule />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/patients"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorPatients />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/lab"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <LabRequests />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/emr"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <EMRHistory />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/settings"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorSettings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Nurse Routes */}
            <Route
              path="/nurse"
              element={
                <ProtectedRoute allowedRoles={['nurse']}>
                  <DashboardLayout>
                    <NurseDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/nurse/wards"
              element={
                <ProtectedRoute allowedRoles={['nurse']}>
                  <DashboardLayout>
                    <NurseWards />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Receptionist Routes */}
            <Route
              path="/receptionist"
              element={
                <ProtectedRoute allowedRoles={['receptionist']}>
                  <DashboardLayout>
                    <ReceptionistDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Pharmacist Routes */}
            <Route
              path="/pharmacist"
              element={
                <ProtectedRoute allowedRoles={['pharmacist']}>
                  <DashboardLayout>
                    <PharmacistDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pharmacist/inventory"
              element={
                <ProtectedRoute allowedRoles={['pharmacist']}>
                  <DashboardLayout>
                    <PharmacistInventory />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pharmacist/billing"
              element={
                <ProtectedRoute allowedRoles={['pharmacist']}>
                  <DashboardLayout>
                    <PharmacistBilling />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Lab Technician Routes */}
            <Route
              path="/labtech"
              element={
                <ProtectedRoute allowedRoles={['labtech']}>
                  <DashboardLayout>
                    <LabTechDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/labtech/requests"
              element={
                <ProtectedRoute allowedRoles={['labtech']}>
                  <DashboardLayout>
                    <LabRequests />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Patient panel routes */}
            <Route
              path="/patient"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <PatientDashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/doctors"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <PatientDoctors />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/schedule"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <PatientSchedule />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/appointments"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <PatientAppointments />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/lab-reports"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <LabRequests />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/emr"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <EMRHistory />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/settings"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <DashboardLayout>
                    <PatientSettings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
