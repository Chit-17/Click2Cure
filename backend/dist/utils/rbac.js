"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logActivity = exports.checkAnyPermission = exports.checkPermission = exports.hasAnyPermission = exports.hasPermission = exports.getPermissionsForRole = exports.rolePermissions = exports.canManageRole = exports.roleHierarchy = void 0;
const AuditLog_js_1 = __importDefault(require("../models/AuditLog.js"));
exports.roleHierarchy = {
    patient: 0,
    receptionist: 1,
    nurse: 1,
    labtech: 1,
    pharmacist: 1,
    doctor: 2,
    admin: 3,
    superadmin: 4,
};
const canManageRole = (actorRole, targetRole) => {
    return exports.roleHierarchy[actorRole] > exports.roleHierarchy[targetRole];
};
exports.canManageRole = canManageRole;
// Explicit permissions map per role
exports.rolePermissions = {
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
const getPermissionsForRole = (role) => {
    const permissions = new Set();
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.patient) {
        exports.rolePermissions.patient.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.receptionist) {
        exports.rolePermissions.receptionist.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.nurse) {
        exports.rolePermissions.nurse.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.labtech) {
        exports.rolePermissions.labtech.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.pharmacist) {
        exports.rolePermissions.pharmacist.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.doctor) {
        exports.rolePermissions.doctor.forEach((permission) => permissions.add(permission));
    }
    if (exports.roleHierarchy[role] >= exports.roleHierarchy.admin) {
        exports.rolePermissions.admin.forEach((permission) => permissions.add(permission));
    }
    if (role === 'superadmin') {
        exports.rolePermissions.superadmin.forEach((permission) => permissions.add(permission));
    }
    return Array.from(permissions);
};
exports.getPermissionsForRole = getPermissionsForRole;
// Check if role has permission
const hasPermission = (role, permission) => {
    return (0, exports.getPermissionsForRole)(role).includes(permission);
};
exports.hasPermission = hasPermission;
const hasAnyPermission = (role, permissions) => {
    return permissions.some((permission) => (0, exports.hasPermission)(role, permission));
};
exports.hasAnyPermission = hasAnyPermission;
// Middleware-based permission checker
const checkPermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ message: 'Unauthorized. User context missing.' });
            return;
        }
        const userRole = req.user.role;
        if (!(0, exports.hasPermission)(userRole, permission)) {
            res.status(403).json({
                message: `Forbidden. You do not have permission '${permission}' required for this action.`,
            });
            return;
        }
        next();
    };
};
exports.checkPermission = checkPermission;
const checkAnyPermission = (...permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ message: 'Unauthorized. User context missing.' });
            return;
        }
        const userRole = req.user.role;
        if (!(0, exports.hasAnyPermission)(userRole, permissions)) {
            res.status(403).json({
                message: 'Forbidden. You do not have any of the permissions required for this action.',
            });
            return;
        }
        next();
    };
};
exports.checkAnyPermission = checkAnyPermission;
// Audit logging utility
const logActivity = async (userId, action, module, details, ipAddress = '127.0.0.1') => {
    try {
        await AuditLog_js_1.default.create({
            userId,
            action,
            module,
            details,
            ipAddress,
        });
    }
    catch (err) {
        console.error('Audit log failed:', err);
    }
};
exports.logActivity = logActivity;
