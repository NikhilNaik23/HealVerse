import React, { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import AuthPage from "./pages/AuthPage";
import { TokenPasswordPage } from "./pages/AuthPasswordPages";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import HospitalsPage from "./pages/HospitalsPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import StaffPage from "./pages/StaffPage";
import DoctorsPage from "./pages/DoctorsPage";
import PatientsPage from "./pages/PatientsPage";
import EmergencyPage from "./pages/EmergencyPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import MedicalRecordsPage from "./pages/MedicalRecordsPage";
import PrescriptionsPage from "./pages/PrescriptionsPage";
import ReportsPage from "./pages/ReportsPage";
import TreatmentsPage from "./pages/TreatmentsPage";
import SurgeriesPage from "./pages/SurgeriesPage";
import RoomsPage from "./pages/RoomsPage";
import BedsPage from "./pages/BedsPage";
import AdmissionsPage from "./pages/AdmissionsPage";
import EquipmentsPage from "./pages/EquipmentsPage";
import BillingPage from "./pages/BillingPage";

function AppShell({ allowedRoles = [], children }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  const { fetchProfile } = useAuthStore();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid #A0E0EF",
            fontSize: "13px",
          },
        }}
      />
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/forgot-password" element={<AuthPage />} />
        <Route path="/reset-password" element={<TokenPasswordPage mode="reset" />} />
        <Route path="/set-password" element={<TokenPasswordPage mode="set" />} />

        {/* Protected Role-Based Routes */}
        <Route path="/dashboard" element={<AppShell><DashboardPage /></AppShell>} />
        <Route path="/profile" element={<AppShell><ProfilePage /></AppShell>} />

        <Route
          path="/hospitals"
          element={<AppShell allowedRoles={["admin"]}><HospitalsPage /></AppShell>}
        />
        <Route
          path="/departments"
          element={<AppShell allowedRoles={["admin"]}><DepartmentsPage /></AppShell>}
        />
        <Route
          path="/staff"
          element={<AppShell allowedRoles={["admin"]}><StaffPage /></AppShell>}
        />
        <Route
          path="/doctors"
          element={<AppShell allowedRoles={["admin", "receptionist"]}><DoctorsPage /></AppShell>}
        />
        <Route
          path="/patients"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor"]}><PatientsPage /></AppShell>}
        />
        <Route
          path="/emergency"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor", "emergencyStaff"]}><EmergencyPage /></AppShell>}
        />
        <Route
          path="/appointments"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor", "emergencyStaff", "patient"]}><AppointmentsPage /></AppShell>}
        />
        <Route
          path="/admissions"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor", "patient"]}><AdmissionsPage /></AppShell>}
        />
        <Route
          path="/medical-records"
          element={<AppShell allowedRoles={["admin", "doctor", "receptionist", "nurse", "patient"]}><MedicalRecordsPage /></AppShell>}
        />
        <Route
          path="/prescriptions"
          element={<AppShell allowedRoles={["admin", "doctor", "nurse", "receptionist", "patient"]}><PrescriptionsPage /></AppShell>}
        />
        <Route
          path="/reports"
          element={<AppShell allowedRoles={["admin", "doctor", "nurse", "patient"]}><ReportsPage /></AppShell>}
        />
        <Route
          path="/treatments"
          element={<AppShell allowedRoles={["admin", "doctor", "patient"]}><TreatmentsPage /></AppShell>}
        />
        <Route
          path="/surgeries"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor", "nurse"]}><SurgeriesPage /></AppShell>}
        />
        <Route
          path="/rooms"
          element={<AppShell allowedRoles={["admin", "receptionist"]}><RoomsPage /></AppShell>}
        />
        <Route
          path="/beds"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor"]}><BedsPage /></AppShell>}
        />
        <Route
          path="/equipments"
          element={<AppShell allowedRoles={["admin", "receptionist", "doctor"]}><EquipmentsPage /></AppShell>}
        />
        <Route
          path="/billing"
          element={<AppShell allowedRoles={["admin", "receptionist", "patient"]}><BillingPage /></AppShell>}
        />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
