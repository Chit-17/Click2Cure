import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.js';
import AuditLog from '../models/AuditLog.js';

export type UserRole =
  | 'superadmin'
  | 'admin'
  | 'doctor'
  | 'nurse'
  | 'receptionist'
  | 'pharmacist'
  | 'labtech'
  | 'patient';

export type Permission =
  | 'manage_all_hospitals'
  | 'manage_roles'
  | 'manage_users'
  | 'manage_departments'
  | 'manage_staff'
  | 'manage_nurses'
  | 'view_all_patients'
  | 'view_all_financials'
  | 'view_all_reports'
  | 'manage_system_configurations'
  | 'manage_permissions'
  | 'view_audit_logs'
  | 'view_department_analytics'
  | 'view_department_patients'
  | 'view_department_reports'
  | 'manage_department_appointments'
  | 'manage_department_inventory'
  | 'access_department_analytics'
  | 'view_assigned_patients'
  | 'view_patient_medical_history'
  | 'create_consultation_notes'
  | 'create_prescriptions'
  | 'request_lab_tests'
  | 'update_treatment_records'
  | 'update_patient_vitals'
  | 'record_observations'
  | 'manage_bed_assignments'
  | 'view_treatment_plans'
  | 'register_patients'
  | 'manage_appointments'
  | 'check_in_out_patients'
  | 'generate_visit_slips'
  | 'manage_medicine_inventory'
  | 'process_prescriptions'
  | 'generate_pharmacy_bills'
  | 'view_prescription_history'
  | 'create_purchase_orders'
  | 'manage_stock_movements'
  | 'track_medicine_expiry'
  | 'view_assigned_test_requests'
  | 'manage_lab_samples'
  | 'upload_test_results'
  | 'generate_lab_reports'
  | 'manage_sample_status'
  | 'view_lab_result_history'
  | 'admit_ipd_patients'
  | 'discharge_ipd_patients'
  | 'manage_ipd_wards'
  | 'manage_ipd_beds'
  | 'track_ipd_treatment'
  | 'manage_billing'
  | 'manage_insurance'
  | 'manage_ambulance'
  | 'manage_assets'
  | 'manage_inventory_procurement'
  | 'view_reports_dashboard'
  | 'manage_notifications'
  | 'view_personal_profile'
  | 'view_personal_history'
  | 'book_appointments'
  | 'view_own_prescriptions'
  | 'view_own_lab_reports'
  | 'view_own_billing'
  | 'download_medical_reports'
  | 'update_own_profile';

export const roleHierarchy: Record<UserRole, number> = {
  patient: 0,
  receptionist: 1,
  nurse: 1,
  labtech: 1,
  pharmacist: 1,
  doctor: 2,
  admin: 3,
  superadmin: 4,
};

export const canManageRole = (actorRole: UserRole, targetRole: UserRole): boolean => {
  return roleHierarchy[actorRole] > roleHierarchy[targetRole];
};

// Explicit permissions map per role
export const rolePermissions: Record<UserRole, Permission[]> = {
  superadmin: [
    'manage_all_hospitals',
    'manage_roles',
    'manage_users',
    'manage_departments',
    'manage_staff',
    'manage_nurses',
    'view_all_patients',
    'view_all_financials',
    'view_all_reports',
    'manage_system_configurations',
    'manage_permissions',
    'view_audit_logs',
    'view_department_analytics',
    'view_department_patients',
    'view_department_reports',
    'manage_department_appointments',
    'manage_department_inventory',
    'access_department_analytics',
    'view_assigned_patients',
    'view_patient_medical_history',
    'create_consultation_notes',
    'create_prescriptions',
    'request_lab_tests',
    'update_treatment_records',
    'update_patient_vitals',
    'record_observations',
    'manage_bed_assignments',
    'view_treatment_plans',
    'register_patients',
    'manage_appointments',
    'check_in_out_patients',
    'generate_visit_slips',
    'manage_medicine_inventory',
    'process_prescriptions',
    'generate_pharmacy_bills',
    'view_prescription_history',
    'create_purchase_orders',
    'manage_stock_movements',
    'track_medicine_expiry',
    'view_assigned_test_requests',
    'manage_lab_samples',
    'upload_test_results',
    'generate_lab_reports',
    'manage_sample_status',
    'view_lab_result_history',
    'admit_ipd_patients',
    'discharge_ipd_patients',
    'manage_ipd_wards',
    'manage_ipd_beds',
    'track_ipd_treatment',
    'manage_billing',
    'manage_insurance',
    'manage_ambulance',
    'manage_assets',
    'manage_inventory_procurement',
    'view_reports_dashboard',
    'manage_notifications',
    'view_personal_profile',
    'view_personal_history',
    'book_appointments',
    'view_own_prescriptions',
    'view_own_lab_reports',
    'view_own_billing',
    'download_medical_reports',
    'update_own_profile',
  ],
  admin: [
    'manage_staff',
    'view_department_patients',
    'view_department_reports',
    'manage_department_appointments',
    'manage_department_inventory',
    'access_department_analytics',
    'view_reports_dashboard',
    'manage_bed_assignments',
    'manage_ipd_wards',
    'manage_ipd_beds',
    'manage_appointments',
  ],
  doctor: [
    'view_assigned_patients',
    'view_patient_medical_history',
    'create_consultation_notes',
    'create_prescriptions',
    'request_lab_tests',
    'update_treatment_records',
    'view_lab_result_history',
  ],
  nurse: [
    'view_assigned_patients',
    'update_patient_vitals',
    'record_observations',
    'manage_bed_assignments',
    'view_treatment_plans',
    'track_ipd_treatment',
  ],
  receptionist: [
    'register_patients',
    'manage_appointments',
    'check_in_out_patients',
    'generate_visit_slips',
    'view_department_patients',
  ],
  pharmacist: [
    'manage_medicine_inventory',
    'process_prescriptions',
    'generate_pharmacy_bills',
    'view_prescription_history',
    'create_purchase_orders',
    'manage_stock_movements',
    'track_medicine_expiry',
  ],
  labtech: [
    'view_assigned_test_requests',
    'manage_lab_samples',
    'upload_test_results',
    'generate_lab_reports',
    'manage_sample_status',
    'view_lab_result_history',
  ],
  patient: [
    'view_personal_profile',
    'view_personal_history',
    'book_appointments',
    'view_own_prescriptions',
    'view_own_lab_reports',
    'view_own_billing',
    'download_medical_reports',
    'update_own_profile',
  ],
};

export const getPermissionsForRole = (role: UserRole): Permission[] => {
  const permissions = new Set<Permission>();

  if (roleHierarchy[role] >= roleHierarchy.patient) {
    rolePermissions.patient.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.receptionist) {
    rolePermissions.receptionist.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.nurse) {
    rolePermissions.nurse.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.labtech) {
    rolePermissions.labtech.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.pharmacist) {
    rolePermissions.pharmacist.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.doctor) {
    rolePermissions.doctor.forEach((permission) => permissions.add(permission));
  }
  if (roleHierarchy[role] >= roleHierarchy.admin) {
    rolePermissions.admin.forEach((permission) => permissions.add(permission));
  }
  if (role === 'superadmin') {
    rolePermissions.superadmin.forEach((permission) => permissions.add(permission));
  }

  return Array.from(permissions);
};

// Check if role has permission
export const hasPermission = (role: UserRole, permission: Permission): boolean => {
  return getPermissionsForRole(role).includes(permission);
};

export const hasAnyPermission = (role: UserRole, permissions: Permission[]): boolean => {
  return permissions.some((permission) => hasPermission(role, permission));
};

// Middleware-based permission checker
export const checkPermission = (permission: Permission) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized. User context missing.' });
      return;
    }

    const userRole = req.user.role as UserRole;

    if (!hasPermission(userRole, permission)) {
      res.status(403).json({
        message: `Forbidden. You do not have permission '${permission}' required for this action.`,
      });
      return;
    }

    next();
  };
};

export const checkAnyPermission = (...permissions: Permission[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized. User context missing.' });
      return;
    }

    const userRole = req.user.role as UserRole;

    if (!hasAnyPermission(userRole, permissions)) {
      res.status(403).json({
        message: 'Forbidden. You do not have any of the permissions required for this action.',
      });
      return;
    }

    next();
  };
};

// Audit logging utility
export const logActivity = async (
  userId: string | null,
  action: string,
  module: string,
  details: string,
  ipAddress: string = '127.0.0.1'
) => {
  try {
    await AuditLog.create({
      userId,
      action,
      module,
      details,
      ipAddress,
    });
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};
