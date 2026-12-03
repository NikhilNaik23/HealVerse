import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { hasRole } from "../lib/roles";
import { LoadingSpinner } from "./ui";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, token, initialized } = useAuthStore();
  const location = useLocation();

  if (!initialized && token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6FAFC]">
        <LoadingSpinner text="Verifying session..." />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !hasRole(user, allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
