import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext.js';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<
    'superadmin' | 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'labtech' | 'patient'
  >;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-t-4 border-brand border-solid"></div>
          <p className="mt-4 text-lg">Loading click2cure...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If authenticated but role not allowed, redirect to respective default dashboard
    if (user.role === 'superadmin' || user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'doctor') return <Navigate to="/doctor" replace />;
    if (user.role === 'nurse') return <Navigate to="/nurse" replace />;
    if (user.role === 'receptionist') return <Navigate to="/receptionist" replace />;
    if (user.role === 'pharmacist') return <Navigate to="/pharmacist" replace />;
    if (user.role === 'labtech') return <Navigate to="/labtech" replace />;
    if (user.role === 'patient') return <Navigate to="/patient" replace />;
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
