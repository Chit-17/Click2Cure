"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const User_js_1 = require("../models/User.js");
const AccessPermission_js_1 = require("../models/AccessPermission.js");
const AccessRole_js_1 = require("../models/AccessRole.js");
const SystemSetting_js_1 = require("../models/SystemSetting.js");
const Department_js_1 = require("../models/Department.js");
const Staff_js_1 = require("../models/Staff.js");
const Doctor_js_1 = require("../models/Doctor.js");
const Patient_js_1 = require("../models/Patient.js");
const Specialty_js_1 = require("../models/Specialty.js");
const Schedule_js_1 = require("../models/Schedule.js");
const Appointment_js_1 = require("../models/Appointment.js");
const Medicine_js_1 = require("../models/Medicine.js");
const Supplier_js_1 = require("../models/Supplier.js");
const LabTest_js_1 = require("../models/LabTest.js");
const LabRequest_js_1 = require("../models/LabRequest.js");
const EMRRecord_js_1 = require("../models/EMRRecord.js");
const Ward_js_1 = require("../models/Ward.js");
const Room_js_1 = require("../models/Room.js");
const Bed_js_1 = require("../models/Bed.js");
const IPDAdmission_js_1 = require("../models/IPDAdmission.js");
const AuditLog_js_1 = require("../models/AuditLog.js");
const PharmacyBill_js_1 = require("../models/PharmacyBill.js");
const Bill_js_1 = require("../models/Bill.js");
const Insurance_js_1 = require("../models/Insurance.js");
const Ambulance_js_1 = require("../models/Ambulance.js");
const Asset_js_1 = require("../models/Asset.js");
const Notification_js_1 = require("../models/Notification.js");
const PurchaseOrder_js_1 = require("../models/PurchaseOrder.js");
const StockMovement_js_1 = require("../models/StockMovement.js");
dotenv_1.default.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/click2cure';
const getEnv = (name, fallback) => {
    const value = process.env[name]?.trim();
    return value && value.length > 0 ? value : fallback;
};
const uniqueDate = (year, month, day) => {
    return new Date(Date.UTC(year, month - 1, day, 9, 0, 0));
};
const syncDocument = async (model, filter, payload) => {
    const existing = await model.findOne(filter);
    if (existing) {
        Object.assign(existing, payload);
        return existing.save();
    }
    return model.create(payload);
};
const syncUser = async (seed) => {
    const password = getEnv(seed.passwordEnv, seed.fallbackPassword);
    const existing = await User_js_1.User.findOne({ email: seed.email });
    if (existing) {
        existing.role = seed.role;
        existing.isActive = seed.isActive ?? true;
        existing.isVerified = seed.isVerified ?? true;
        existing.password = password;
        return existing.save();
    }
    return User_js_1.User.create({
        email: seed.email,
        password,
        role: seed.role,
        isActive: seed.isActive ?? true,
        isVerified: seed.isVerified ?? true,
    });
};
const permissionSeeds = [
    { key: 'user.create', module: 'User Management', action: 'create', description: 'Create system users' },
    { key: 'user.read', module: 'User Management', action: 'read', description: 'View system users' },
    { key: 'user.update', module: 'User Management', action: 'update', description: 'Update user profiles' },
    { key: 'user.delete', module: 'User Management', action: 'delete', description: 'Delete user profiles' },
    { key: 'role.manage', module: 'System', action: 'manage', description: 'Manage roles and hierarchy' },
    { key: 'permission.manage', module: 'System', action: 'manage', description: 'Manage permissions' },
    { key: 'audit.view', module: 'System', action: 'view', description: 'View audit logs' },
    { key: 'settings.manage', module: 'System', action: 'manage', description: 'Manage system settings' },
    { key: 'department.manage', module: 'Department Management', action: 'manage', description: 'Create and manage departments' },
    { key: 'staff.manage', module: 'Staff Management', action: 'manage', description: 'Manage department staff' },
    { key: 'nurse.manage', module: 'Nurse Management', action: 'manage', description: 'Manage nurses' },
    { key: 'reception.manage', module: 'Reception Management', action: 'manage', description: 'Manage reception work queues' },
    { key: 'patient.create', module: 'Patient Management', action: 'create', description: 'Register patients' },
    { key: 'patient.read', module: 'Patient Management', action: 'read', description: 'View patient profiles' },
    { key: 'patient.update', module: 'Patient Management', action: 'update', description: 'Update patient profiles' },
    { key: 'patient.delete', module: 'Patient Management', action: 'delete', description: 'Delete patient records' },
    { key: 'appointment.create', module: 'Appointment Management', action: 'create', description: 'Create appointments' },
    { key: 'appointment.read', module: 'Appointment Management', action: 'read', description: 'View appointments' },
    { key: 'appointment.update', module: 'Appointment Management', action: 'update', description: 'Update appointments' },
    { key: 'appointment.cancel', module: 'Appointment Management', action: 'cancel', description: 'Cancel appointments' },
    { key: 'medicine.create', module: 'Pharmacy', action: 'create', description: 'Create medicine master data' },
    { key: 'medicine.read', module: 'Pharmacy', action: 'read', description: 'View medicine inventory' },
    { key: 'medicine.update', module: 'Pharmacy', action: 'update', description: 'Update medicine inventory' },
    { key: 'medicine.delete', module: 'Pharmacy', action: 'delete', description: 'Delete medicine inventory records' },
    { key: 'prescription.process', module: 'Pharmacy', action: 'process', description: 'Process prescriptions' },
    { key: 'inventory.manage', module: 'Inventory and Procurement', action: 'manage', description: 'Manage stock and inventory' },
    { key: 'procurement.manage', module: 'Inventory and Procurement', action: 'manage', description: 'Manage purchase orders and suppliers' },
    { key: 'labtest.create', module: 'Laboratory', action: 'create', description: 'Create lab test master data' },
    { key: 'labtest.read', module: 'Laboratory', action: 'read', description: 'View lab tests and requests' },
    { key: 'labtest.update', module: 'Laboratory', action: 'update', description: 'Update lab test results' },
    { key: 'report.generate', module: 'Laboratory', action: 'generate', description: 'Generate lab reports' },
    { key: 'bill.create', module: 'Billing', action: 'create', description: 'Create bills' },
    { key: 'bill.read', module: 'Billing', action: 'read', description: 'View billing data' },
    { key: 'bill.update', module: 'Billing', action: 'update', description: 'Update bill status' },
    { key: 'payment.collect', module: 'Billing', action: 'collect', description: 'Collect payments' },
    { key: 'emr.create', module: 'EMR', action: 'create', description: 'Create medical records' },
    { key: 'emr.read', module: 'EMR', action: 'read', description: 'Read medical records' },
    { key: 'emr.update', module: 'EMR', action: 'update', description: 'Update medical records' },
    { key: 'ipd.manage', module: 'IPD', action: 'manage', description: 'Manage inpatient care' },
    { key: 'opd.manage', module: 'OPD', action: 'manage', description: 'Manage outpatient care' },
    { key: 'notification.manage', module: 'Notifications', action: 'manage', description: 'Manage alerts and notifications' },
    { key: 'analytics.view', module: 'Reports and Analytics', action: 'view', description: 'View analytics dashboards' },
    { key: 'insurance.manage', module: 'Billing and Insurance', action: 'manage', description: 'Manage insurance records' },
    { key: 'ambulance.manage', module: 'Ambulance Management', action: 'manage', description: 'Manage ambulance fleet' },
    { key: 'asset.manage', module: 'Equipment and Assets', action: 'manage', description: 'Manage assets and equipment' },
];
const roleSeeds = [
    {
        key: 'superadmin',
        name: 'Super Admin',
        description: 'Full system access across every hospital module and configuration.',
        hierarchyLevel: 8,
        permissions: permissionSeeds.map((permission) => permission.key),
    },
    {
        key: 'admin',
        name: 'Admin / Head of Department',
        description: 'Department authority with scoped operational and staff access.',
        hierarchyLevel: 7,
        permissions: [
            'user.read',
            'patient.read',
            'patient.update',
            'appointment.read',
            'appointment.update',
            'appointment.cancel',
            'staff.manage',
            'department.manage',
            'inventory.manage',
            'analytics.view',
            'bill.read',
            'emr.read',
        ],
    },
    {
        key: 'doctor',
        name: 'Doctor',
        description: 'Clinical treatment, EMR review, and lab ordering access.',
        hierarchyLevel: 6,
        permissions: [
            'patient.read',
            'appointment.read',
            'appointment.update',
            'emr.create',
            'emr.read',
            'emr.update',
            'labtest.read',
            'report.generate',
            'prescription.process',
        ],
    },
    {
        key: 'nurse',
        name: 'Nurse',
        description: 'Patient care support, vitals, and inpatient workflow assistance.',
        hierarchyLevel: 5,
        permissions: [
            'patient.read',
            'appointment.read',
            'emr.read',
            'ipd.manage',
            'notification.manage',
        ],
    },
    {
        key: 'receptionist',
        name: 'Receptionist',
        description: 'Front-desk patient registration and appointment coordination.',
        hierarchyLevel: 4,
        permissions: [
            'patient.create',
            'patient.read',
            'patient.update',
            'appointment.create',
            'appointment.read',
            'appointment.update',
            'appointment.cancel',
            'reception.manage',
        ],
    },
    {
        key: 'pharmacist',
        name: 'Pharmacist',
        description: 'Pharmacy inventory, prescription fulfillment, and billing support.',
        hierarchyLevel: 3,
        permissions: [
            'medicine.create',
            'medicine.read',
            'medicine.update',
            'medicine.delete',
            'prescription.process',
            'inventory.manage',
            'procurement.manage',
            'bill.create',
            'bill.read',
            'payment.collect',
        ],
    },
    {
        key: 'labtech',
        name: 'Lab Technician',
        description: 'Sample handling, lab processing, and report generation.',
        hierarchyLevel: 3,
        permissions: [
            'labtest.read',
            'labtest.update',
            'report.generate',
            'patient.read',
            'notification.manage',
        ],
    },
    {
        key: 'patient',
        name: 'Patient',
        description: 'Personal profile, appointments, prescriptions, and reports.',
        hierarchyLevel: 1,
        permissions: [
            'patient.read',
            'patient.update',
            'appointment.create',
            'appointment.read',
            'appointment.cancel',
            'bill.read',
            'emr.read',
            'labtest.read',
        ],
    },
];
const specialtySeeds = [
    { id: 1, sname: 'General Medicine' },
    { id: 2, sname: 'Cardiology' },
    { id: 3, sname: 'Neurology' },
    { id: 4, sname: 'Orthopedics' },
    { id: 5, sname: 'Pediatrics' },
    { id: 6, sname: 'Dermatology' },
    { id: 7, sname: 'ENT' },
    { id: 8, sname: 'Gynecology' },
    { id: 9, sname: 'Oncology' },
    { id: 10, sname: 'Emergency Medicine' },
];
const departmentSeeds = [
    { key: 'general-medicine', name: 'General Medicine', description: 'Outpatient consultations and routine care.', headKey: 'admin.general' },
    { key: 'cardiology', name: 'Cardiology', description: 'Heart and vascular diagnostics and treatment.', headKey: 'admin.cardiology' },
    { key: 'neurology', name: 'Neurology', description: 'Nervous system and brain care.', headKey: 'admin.neurology' },
    { key: 'orthopedics', name: 'Orthopedics', description: 'Bone, joint, and musculoskeletal services.', headKey: 'admin.orthopedics' },
    { key: 'pediatrics', name: 'Pediatrics', description: 'Child health and pediatric specialty care.', headKey: 'admin.pediatrics' },
    { key: 'dermatology', name: 'Dermatology', description: 'Skin, hair, and allergy care.', headKey: 'admin.dermatology' },
    { key: 'ent', name: 'ENT', description: 'Ear, nose, and throat services.', headKey: 'admin.ent' },
    { key: 'gynecology', name: 'Gynecology', description: 'Women’s health and maternity support.', headKey: 'admin.gynecology' },
    { key: 'oncology', name: 'Oncology', description: 'Cancer screening and treatment services.', headKey: 'admin.oncology' },
    { key: 'emergency', name: 'Emergency', description: '24/7 urgent care and stabilization.', headKey: 'admin.emergency' },
];
const supplierSeeds = [
    { name: 'MediSource Distributors', contactName: 'Anita Sharma', phone: '0805550011', email: 'orders@medisource.example', address: '12 Pharma Park, Bangalore' },
    { name: 'Apex Healthcare Supplies', contactName: 'Rahul Mehta', phone: '0805550012', email: 'procurement@apexhealth.example', address: '88 Industrial Road, Mumbai' },
    { name: 'Global Diagnostics Pvt Ltd', contactName: 'Sara Khan', phone: '0805550013', email: 'sales@globaldiagnostics.example', address: '44 Lab Avenue, Delhi' },
    { name: 'CureWell Pharma', contactName: 'Sandeep Rao', phone: '0805550014', email: 'support@curewell.example', address: '19 MedTech Lane, Hyderabad' },
];
const labTestSeeds = [
    { testName: 'Complete Blood Count (CBC)', description: 'Evaluates overall health and detects a variety of disorders.', category: 'Hematology', cost: 350 },
    { testName: 'Fasting Blood Sugar (FBS)', description: 'Measures blood glucose after fasting.', category: 'Biochemistry', cost: 150 },
    { testName: 'Lipid Profile', description: 'Assesses cholesterol and cardiovascular risk.', category: 'Biochemistry', cost: 800 },
    { testName: 'Thyroid Panel', description: 'Checks thyroid gland function.', category: 'Endocrinology', cost: 950 },
    { testName: 'Urine Routine', description: 'Screens for urinary tract and kidney conditions.', category: 'Pathology', cost: 200 },
];
const medicineSeeds = [
    { name: 'Paracetamol 650mg', batchNumber: 'BAT-101', expiryDate: uniqueDate(2028, 12, 31), quantity: 500, reorderLevel: 80, unit: 'tablet', category: 'analgesic', purchasePrice: 1.2, sellingPrice: 2.5, manufacturer: 'Cipla Ltd', description: 'For fever and mild pain', supplierName: 'MediSource Distributors' },
    { name: 'Amoxicillin 500mg', batchNumber: 'BAT-102', expiryDate: uniqueDate(2027, 6, 30), quantity: 200, reorderLevel: 50, unit: 'capsule', category: 'antibiotic', purchasePrice: 4.5, sellingPrice: 8, manufacturer: 'GlaxoSmithKline', description: 'Broad spectrum antibiotic', supplierName: 'Apex Healthcare Supplies' },
    { name: 'Atorvastatin 20mg', batchNumber: 'BAT-103', expiryDate: uniqueDate(2026, 5, 15), quantity: 80, reorderLevel: 30, unit: 'tablet', category: 'cardiac', purchasePrice: 8, sellingPrice: 15, manufacturer: 'Pfizer Inc', description: 'Cholesterol regulation', supplierName: 'CureWell Pharma' },
    { name: 'Metformin 500mg', batchNumber: 'BAT-104', expiryDate: uniqueDate(2026, 6, 10), quantity: 150, reorderLevel: 40, unit: 'tablet', category: 'diabetes', purchasePrice: 2, sellingPrice: 5, manufacturer: 'Sun Pharma', description: 'Diabetes management', supplierName: 'MediSource Distributors' },
    { name: 'Cetirizine 10mg', batchNumber: 'BAT-105', expiryDate: uniqueDate(2027, 3, 31), quantity: 260, reorderLevel: 60, unit: 'tablet', category: 'antihistamine', purchasePrice: 1.1, sellingPrice: 2.2, manufacturer: 'Aurobindo Pharma', description: 'Allergy relief', supplierName: 'Global Diagnostics Pvt Ltd' },
];
const roleUserSeeds = [
    { key: 'superadmin', email: getEnv('DEFAULT_SUPERADMIN_EMAIL', 'superadmin@click2cure.com'), passwordEnv: 'DEFAULT_SUPERADMIN_PASSWORD', fallbackPassword: 'SuperAdmin@123', role: 'superadmin', isVerified: true, isActive: true },
    { key: 'admin.general', email: getEnv('GENERAL_ADMIN_EMAIL', 'general.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.cardiology', email: getEnv('CARDIOLOGY_ADMIN_EMAIL', 'cardiology.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.neurology', email: getEnv('NEUROLOGY_ADMIN_EMAIL', 'neurology.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.orthopedics', email: getEnv('ORTHOPEDICS_ADMIN_EMAIL', 'orthopedics.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.pediatrics', email: getEnv('PEDIATRICS_ADMIN_EMAIL', 'pediatrics.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.dermatology', email: getEnv('DERMATOLOGY_ADMIN_EMAIL', 'dermatology.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.ent', email: getEnv('ENT_ADMIN_EMAIL', 'ent.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.gynecology', email: getEnv('GYNECOLOGY_ADMIN_EMAIL', 'gynecology.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.oncology', email: getEnv('ONCOLOGY_ADMIN_EMAIL', 'oncology.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'admin.emergency', email: getEnv('EMERGENCY_ADMIN_EMAIL', 'emergency.admin@click2cure.com'), passwordEnv: 'DEFAULT_ADMIN_PASSWORD', fallbackPassword: 'Admin@123', role: 'admin', isVerified: true, isActive: true },
    { key: 'doctor.cardiology', email: getEnv('CARDIOLOGY_DOCTOR_EMAIL', 'dr.cardio@click2cure.com'), passwordEnv: 'DEFAULT_DOCTOR_PASSWORD', fallbackPassword: 'Doctor@123', role: 'doctor', isVerified: true, isActive: true },
    { key: 'doctor.neurology', email: getEnv('NEUROLOGY_DOCTOR_EMAIL', 'dr.neuro@click2cure.com'), passwordEnv: 'DEFAULT_DOCTOR_PASSWORD', fallbackPassword: 'Doctor@123', role: 'doctor', isVerified: true, isActive: true },
    { key: 'doctor.orthopedics', email: getEnv('ORTHOPEDICS_DOCTOR_EMAIL', 'dr.ortho@click2cure.com'), passwordEnv: 'DEFAULT_DOCTOR_PASSWORD', fallbackPassword: 'Doctor@123', role: 'doctor', isVerified: true, isActive: true },
    { key: 'doctor.pediatrics', email: getEnv('PEDIATRICS_DOCTOR_EMAIL', 'dr.pedia@click2cure.com'), passwordEnv: 'DEFAULT_DOCTOR_PASSWORD', fallbackPassword: 'Doctor@123', role: 'doctor', isVerified: true, isActive: true },
    { key: 'doctor.general', email: getEnv('GENERAL_DOCTOR_EMAIL', 'dr.general@click2cure.com'), passwordEnv: 'DEFAULT_DOCTOR_PASSWORD', fallbackPassword: 'Doctor@123', role: 'doctor', isVerified: true, isActive: true },
    { key: 'nurse.cardiology', email: getEnv('CARDIOLOGY_NURSE_EMAIL', 'nurse.cardio@click2cure.com'), passwordEnv: 'DEFAULT_NURSE_PASSWORD', fallbackPassword: 'Nurse@123', role: 'nurse', isVerified: true, isActive: true },
    { key: 'nurse.emergency', email: getEnv('EMERGENCY_NURSE_EMAIL', 'nurse.emergency@click2cure.com'), passwordEnv: 'DEFAULT_NURSE_PASSWORD', fallbackPassword: 'Nurse@123', role: 'nurse', isVerified: true, isActive: true },
    { key: 'nurse.pediatrics', email: getEnv('PEDIATRICS_NURSE_EMAIL', 'nurse.pedia@click2cure.com'), passwordEnv: 'DEFAULT_NURSE_PASSWORD', fallbackPassword: 'Nurse@123', role: 'nurse', isVerified: true, isActive: true },
    { key: 'receptionist.frontdesk', email: getEnv('RECEPTIONIST_EMAIL', 'frontdesk@click2cure.com'), passwordEnv: 'DEFAULT_RECEPTIONIST_PASSWORD', fallbackPassword: 'Reception@123', role: 'receptionist', isVerified: true, isActive: true },
    { key: 'receptionist.east', email: getEnv('RECEPTIONIST_EAST_EMAIL', 'eastfrontdesk@click2cure.com'), passwordEnv: 'DEFAULT_RECEPTIONIST_PASSWORD', fallbackPassword: 'Reception@123', role: 'receptionist', isVerified: true, isActive: true },
    { key: 'pharmacist.main', email: getEnv('PHARMACIST_EMAIL', 'pharmacy@click2cure.com'), passwordEnv: 'DEFAULT_PHARMACIST_PASSWORD', fallbackPassword: 'Pharma@123', role: 'pharmacist', isVerified: true, isActive: true },
    { key: 'labtech.main', email: getEnv('LABTECH_EMAIL', 'lab@click2cure.com'), passwordEnv: 'DEFAULT_LABTECH_PASSWORD', fallbackPassword: 'Lab@123', role: 'labtech', isVerified: true, isActive: true },
    { key: 'labtech.evening', email: getEnv('LABTECH_EVENING_EMAIL', 'lab.evening@click2cure.com'), passwordEnv: 'DEFAULT_LABTECH_PASSWORD', fallbackPassword: 'Lab@123', role: 'labtech', isVerified: true, isActive: true },
    { key: 'patient.john', email: getEnv('PATIENT_JOHN_EMAIL', 'john.doe@click2cure.com'), passwordEnv: 'DEFAULT_PATIENT_PASSWORD', fallbackPassword: 'Patient@123', role: 'patient', isVerified: true, isActive: true },
    { key: 'patient.maya', email: getEnv('PATIENT_MAYA_EMAIL', 'maya.fernandez@click2cure.com'), passwordEnv: 'DEFAULT_PATIENT_PASSWORD', fallbackPassword: 'Patient@123', role: 'patient', isVerified: true, isActive: true },
    { key: 'patient.rahul', email: getEnv('PATIENT_RAHUL_EMAIL', 'rahul.singh@click2cure.com'), passwordEnv: 'DEFAULT_PATIENT_PASSWORD', fallbackPassword: 'Patient@123', role: 'patient', isVerified: true, isActive: true },
    { key: 'patient.ida', email: getEnv('PATIENT_IDA_EMAIL', 'ida.patel@click2cure.com'), passwordEnv: 'DEFAULT_PATIENT_PASSWORD', fallbackPassword: 'Patient@123', role: 'patient', isVerified: true, isActive: true },
];
const doSeed = async () => {
    await mongoose_1.default.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding.');
    const permissionDocs = new Map();
    for (const seed of permissionSeeds) {
        const doc = await syncDocument(AccessPermission_js_1.AccessPermission, { key: seed.key }, seed);
        permissionDocs.set(seed.key, doc);
    }
    const roleDocs = new Map();
    for (const seed of roleSeeds) {
        const permissionIds = seed.permissions.map((permissionKey) => permissionDocs.get(permissionKey)?._id).filter(Boolean);
        const doc = await syncDocument(AccessRole_js_1.AccessRole, { key: seed.key }, { ...seed, permissions: permissionIds });
        roleDocs.set(seed.key, doc);
    }
    const specialtyDocs = new Map();
    for (const specialty of specialtySeeds) {
        const doc = await syncDocument(Specialty_js_1.Specialty, { id: specialty.id }, specialty);
        specialtyDocs.set(specialty.id, doc);
    }
    const systemSettings = [
        {
            key: 'hospital.profile',
            category: 'hospital',
            value: {
                name: 'Click2Cure Hospital',
                registrationCode: 'C2C-HMS-001',
                address: '123 Medical Plaza, Bangalore',
                phone: '+91 80 4000 1234',
                email: 'info@click2cure.com',
                timezone: 'Asia/Kolkata',
                currency: 'INR',
            },
            description: 'Core hospital identity and contact details',
        },
        {
            key: 'working.hours',
            category: 'operations',
            value: {
                weekdays: { open: '08:00', close: '20:00' },
                saturday: { open: '08:00', close: '14:00' },
                sunday: { open: '09:00', close: '13:00' },
            },
            description: 'Working hours for clinical and administrative services',
        },
        {
            key: 'appointment.settings',
            category: 'appointments',
            value: {
                slotDurationMinutes: 15,
                maxAdvanceBookingDays: 30,
                cancellationCutoffHours: 2,
                allowWalkIns: true,
            },
            description: 'Appointment scheduling policy',
        },
        {
            key: 'notification.settings',
            category: 'notifications',
            value: {
                emailEnabled: true,
                smsEnabled: false,
                inAppEnabled: true,
            },
            description: 'Notification delivery configuration',
        },
        {
            key: 'email.configuration',
            category: 'integrations',
            value: {
                smtpHost: 'smtp.example.com',
                smtpPort: 587,
                username: 'noreply@click2cure.com',
                password: 'configure-in-env',
                fromAddress: 'noreply@click2cure.com',
            },
            description: 'Placeholder SMTP configuration for email delivery',
        },
    ];
    for (const setting of systemSettings) {
        await syncDocument(SystemSetting_js_1.SystemSetting, { key: setting.key }, setting);
    }
    const userDocs = new Map();
    for (const seed of roleUserSeeds) {
        const doc = await syncUser(seed);
        userDocs.set(seed.key, doc);
    }
    const departmentDocs = new Map();
    for (const seed of departmentSeeds) {
        const department = await syncDocument(Department_js_1.Department, { name: seed.name }, {
            name: seed.name,
            description: seed.description,
            hod: userDocs.get(seed.headKey)?._id ?? null,
            status: 'active',
        });
        departmentDocs.set(seed.key, department);
    }
    const staffSeeds = [
        { userKey: 'superadmin', name: 'Principal Super Admin', nic: '000000001V', tel: '0711111111', role: 'superadmin', departmentKey: 'emergency' },
        { userKey: 'admin.general', name: 'Dr. Maya General', nic: '000000002V', tel: '0711111112', role: 'admin', departmentKey: 'general-medicine' },
        { userKey: 'admin.cardiology', name: 'Dr. Arthur Heart', nic: '000000003V', tel: '0711111113', role: 'admin', departmentKey: 'cardiology' },
        { userKey: 'admin.neurology', name: 'Dr. Priya Nerve', nic: '000000004V', tel: '0711111114', role: 'admin', departmentKey: 'neurology' },
        { userKey: 'admin.orthopedics', name: 'Dr. Omar Bone', nic: '000000005V', tel: '0711111115', role: 'admin', departmentKey: 'orthopedics' },
        { userKey: 'admin.pediatrics', name: 'Dr. Sara Child', nic: '000000006V', tel: '0711111116', role: 'admin', departmentKey: 'pediatrics' },
        { userKey: 'admin.dermatology', name: 'Dr. Nisha Skin', nic: '000000007V', tel: '0711111117', role: 'admin', departmentKey: 'dermatology' },
        { userKey: 'admin.ent', name: 'Dr. Ian Ear', nic: '000000008V', tel: '0711111118', role: 'admin', departmentKey: 'ent' },
        { userKey: 'admin.gynecology', name: 'Dr. Leena Care', nic: '000000009V', tel: '0711111119', role: 'admin', departmentKey: 'gynecology' },
        { userKey: 'admin.oncology', name: 'Dr. Rohan Hope', nic: '000000010V', tel: '0711111120', role: 'admin', departmentKey: 'oncology' },
        { userKey: 'admin.emergency', name: 'Dr. Felix Rapid', nic: '000000011V', tel: '0711111121', role: 'admin', departmentKey: 'emergency' },
        { userKey: 'nurse.cardiology', name: 'Nurse Florence Heart', nic: '000000012V', tel: '0722222222', role: 'nurse', departmentKey: 'cardiology' },
        { userKey: 'nurse.emergency', name: 'Nurse Clara Triage', nic: '000000013V', tel: '0722222223', role: 'nurse', departmentKey: 'emergency' },
        { userKey: 'nurse.pediatrics', name: 'Nurse Lily Care', nic: '000000014V', tel: '0722222224', role: 'nurse', departmentKey: 'pediatrics' },
        { userKey: 'receptionist.frontdesk', name: 'Receptionist Joy Desk', nic: '000000015V', tel: '0733333331', role: 'receptionist', departmentKey: 'general-medicine' },
        { userKey: 'receptionist.east', name: 'Receptionist Noor Desk', nic: '000000016V', tel: '0733333332', role: 'receptionist', departmentKey: 'emergency' },
        { userKey: 'pharmacist.main', name: 'Pharmacist John Pemberton', nic: '000000017V', tel: '0744444441', role: 'pharmacist', departmentKey: 'general-medicine' },
        { userKey: 'labtech.main', name: 'Lab Tech Marie Curie', nic: '000000018V', tel: '0755555551', role: 'labtech', departmentKey: 'general-medicine' },
        { userKey: 'labtech.evening', name: 'Lab Tech Alan Result', nic: '000000019V', tel: '0755555552', role: 'labtech', departmentKey: 'emergency' },
    ];
    for (const seed of staffSeeds) {
        await syncDocument(Staff_js_1.Staff, { userId: userDocs.get(seed.userKey)?._id }, {
            userId: userDocs.get(seed.userKey)?._id,
            name: seed.name,
            nic: seed.nic,
            tel: seed.tel,
            role: seed.role,
            departmentId: departmentDocs.get(seed.departmentKey)?._id ?? null,
        });
    }
    const doctorSeeds = [
        { userKey: 'doctor.cardiology', name: 'Dr. Helena Pulse', nic: '000000020V', tel: '0766666661', licenseNumber: 'MED-CA-1001', qualification: 'MD, DM Cardiology', specialtyId: 2, departmentKey: 'cardiology', experienceYears: 14, consultationFee: 1800, averageRating: 4.9, status: 'available' },
        { userKey: 'doctor.neurology', name: 'Dr. Victor Neuron', nic: '000000021V', tel: '0766666662', licenseNumber: 'MED-NE-1002', qualification: 'MBBS, MD Neurology', specialtyId: 3, departmentKey: 'neurology', experienceYears: 11, consultationFee: 1700, averageRating: 4.7, status: 'busy' },
        { userKey: 'doctor.orthopedics', name: 'Dr. Asha Frame', nic: '000000022V', tel: '0766666663', licenseNumber: 'MED-OR-1003', qualification: 'MBBS, MS Orthopedics', specialtyId: 4, departmentKey: 'orthopedics', experienceYears: 9, consultationFee: 1500, averageRating: 4.6, status: 'available' },
        { userKey: 'doctor.pediatrics', name: 'Dr. Nina Child', nic: '000000023V', tel: '0766666664', licenseNumber: 'MED-PE-1004', qualification: 'MBBS, MD Pediatrics', specialtyId: 5, departmentKey: 'pediatrics', experienceYears: 8, consultationFee: 1400, averageRating: 4.8, status: 'on_leave' },
        { userKey: 'doctor.general', name: 'Dr. Owen General', nic: '000000024V', tel: '0766666665', licenseNumber: 'MED-GE-1005', qualification: 'MBBS, MD General Medicine', specialtyId: 1, departmentKey: 'general-medicine', experienceYears: 12, consultationFee: 1200, averageRating: 4.5, status: 'available' },
    ];
    const doctorDocs = new Map();
    for (const seed of doctorSeeds) {
        const doctor = await syncDocument(Doctor_js_1.Doctor, { userId: userDocs.get(seed.userKey)?._id }, {
            userId: userDocs.get(seed.userKey)?._id,
            name: seed.name,
            nic: seed.nic,
            tel: seed.tel,
            licenseNumber: seed.licenseNumber,
            qualification: seed.qualification,
            experienceYears: seed.experienceYears,
            consultationFee: seed.consultationFee,
            averageRating: seed.averageRating,
            status: seed.status,
            specialty: seed.specialtyId,
            departmentId: departmentDocs.get(seed.departmentKey)?._id ?? null,
        });
        doctorDocs.set(seed.userKey, doctor);
    }
    const patientSeeds = [
        { userKey: 'patient.john', name: 'John Doe', address: '123 Healing Garden St, Bangalore', nic: '123456789V', dob: '1990-01-01', tel: '0712345678' },
        { userKey: 'patient.maya', name: 'Maya Fernandez', address: '56 Lake View Rd, Chennai', nic: '987654321V', dob: '1988-07-19', tel: '0712345679' },
        { userKey: 'patient.rahul', name: 'Rahul Singh', address: '89 Sunrise Colony, Pune', nic: '456789123V', dob: '1979-03-11', tel: '0712345680' },
        { userKey: 'patient.ida', name: 'Ida Patel', address: '102 Green Park, Ahmedabad', nic: '789123456V', dob: '2001-12-05', tel: '0712345681' },
    ];
    const patientDocs = new Map();
    for (const seed of patientSeeds) {
        const patient = await syncDocument(Patient_js_1.Patient, { userId: userDocs.get(seed.userKey)?._id }, {
            userId: userDocs.get(seed.userKey)?._id,
            name: seed.name,
            address: seed.address,
            nic: seed.nic,
            dob: new Date(seed.dob),
            tel: seed.tel,
        });
        patientDocs.set(seed.userKey, patient);
    }
    const supplierDocs = new Map();
    for (const seed of supplierSeeds) {
        const supplier = await syncDocument(Supplier_js_1.Supplier, { name: seed.name }, seed);
        supplierDocs.set(seed.name, supplier);
    }
    const medicineDocs = new Map();
    for (const seed of medicineSeeds) {
        const supplier = supplierDocs.get(seed.supplierName);
        const medicine = await syncDocument(Medicine_js_1.Medicine, { batchNumber: seed.batchNumber }, {
            name: seed.name,
            batchNumber: seed.batchNumber,
            expiryDate: seed.expiryDate,
            quantity: seed.quantity,
            reorderLevel: seed.reorderLevel,
            unit: seed.unit,
            category: seed.category,
            purchasePrice: seed.purchasePrice,
            sellingPrice: seed.sellingPrice,
            manufacturer: seed.manufacturer,
            description: seed.description,
            supplierId: supplier?._id ?? null,
            isActive: true,
        });
        medicineDocs.set(seed.batchNumber, medicine);
    }
    const wards = [
        { key: 'cardiology-icu', wardNumber: 'W-201', wardType: 'icu', totalBeds: 2, departmentKey: 'cardiology' },
        { key: 'general-medicine', wardNumber: 'W-301', wardType: 'general', totalBeds: 4, departmentKey: 'general-medicine' },
        { key: 'neurology-private', wardNumber: 'W-401', wardType: 'private', totalBeds: 3, departmentKey: 'neurology' },
        { key: 'pediatrics-semi', wardNumber: 'W-501', wardType: 'semi-private', totalBeds: 3, departmentKey: 'pediatrics' },
        { key: 'emergency-general', wardNumber: 'W-601', wardType: 'general', totalBeds: 5, departmentKey: 'emergency' },
    ];
    const wardDocs = new Map();
    for (const wardSeed of wards) {
        const ward = await syncDocument(Ward_js_1.Ward, { wardNumber: wardSeed.wardNumber }, {
            wardNumber: wardSeed.wardNumber,
            wardType: wardSeed.wardType,
            totalBeds: wardSeed.totalBeds,
            departmentId: departmentDocs.get(wardSeed.departmentKey)?._id,
        });
        wardDocs.set(wardSeed.key, ward);
    }
    const roomSeeds = [
        { key: 'cardiology-room-1', roomNumber: 'R-201A', wardKey: 'cardiology-icu', roomType: 'icu', capacity: 1 },
        { key: 'cardiology-room-2', roomNumber: 'R-201B', wardKey: 'cardiology-icu', roomType: 'icu', capacity: 1 },
        { key: 'general-room-1', roomNumber: 'R-301A', wardKey: 'general-medicine', roomType: 'general', capacity: 2 },
        { key: 'pediatrics-room-1', roomNumber: 'R-501A', wardKey: 'pediatrics-semi', roomType: 'semi-private', capacity: 2 },
        { key: 'emergency-room-1', roomNumber: 'R-601A', wardKey: 'emergency-general', roomType: 'general', capacity: 2 },
    ];
    const roomDocs = new Map();
    for (const roomSeed of roomSeeds) {
        const room = await syncDocument(Room_js_1.Room, { roomNumber: roomSeed.roomNumber, wardId: wardDocs.get(roomSeed.wardKey)?._id }, {
            roomNumber: roomSeed.roomNumber,
            wardId: wardDocs.get(roomSeed.wardKey)?._id,
            roomType: roomSeed.roomType,
            capacity: roomSeed.capacity,
            status: 'available',
        });
        roomDocs.set(roomSeed.key, room);
    }
    const bedSeeds = [
        { bedNumber: 'B-201A', wardKey: 'cardiology-icu', roomKey: 'cardiology-room-1', status: 'occupied' },
        { bedNumber: 'B-201B', wardKey: 'cardiology-icu', roomKey: 'cardiology-room-2', status: 'available' },
        { bedNumber: 'B-301A', wardKey: 'general-medicine', roomKey: 'general-room-1', status: 'available' },
        { bedNumber: 'B-301B', wardKey: 'general-medicine', roomKey: 'general-room-1', status: 'available' },
        { bedNumber: 'B-401A', wardKey: 'neurology-private', roomKey: 'general-room-1', status: 'maintenance' },
        { bedNumber: 'B-501A', wardKey: 'pediatrics-semi', roomKey: 'pediatrics-room-1', status: 'available' },
        { bedNumber: 'B-601A', wardKey: 'emergency-general', roomKey: 'emergency-room-1', status: 'occupied' },
    ];
    const bedDocs = new Map();
    for (const bedSeed of bedSeeds) {
        const bed = await syncDocument(Bed_js_1.Bed, { bedNumber: bedSeed.bedNumber, wardId: wardDocs.get(bedSeed.wardKey)?._id }, {
            bedNumber: bedSeed.bedNumber,
            wardId: wardDocs.get(bedSeed.wardKey)?._id,
            roomId: roomDocs.get(bedSeed.roomKey)?._id ?? null,
            status: bedSeed.status,
        });
        bedDocs.set(bedSeed.bedNumber, bed);
    }
    const scheduleSeeds = [
        { key: 'cardiology-session', doctorKey: 'doctor.cardiology', title: 'Cardiology OPD Morning', date: uniqueDate(2026, 6, 1), time: '09:00', nop: 20 },
        { key: 'neurology-session', doctorKey: 'doctor.neurology', title: 'Neurology Consultation', date: uniqueDate(2026, 6, 2), time: '10:30', nop: 18 },
        { key: 'orthopedics-session', doctorKey: 'doctor.orthopedics', title: 'Orthopedics Follow-up', date: uniqueDate(2026, 6, 3), time: '11:00', nop: 16 },
        { key: 'pediatrics-session', doctorKey: 'doctor.pediatrics', title: 'Pediatrics Clinic', date: uniqueDate(2026, 6, 4), time: '14:00', nop: 22 },
        { key: 'general-session', doctorKey: 'doctor.general', title: 'General Medicine Walk-in', date: uniqueDate(2026, 6, 5), time: '15:00', nop: 24 },
    ];
    const scheduleDocs = new Map();
    for (const seed of scheduleSeeds) {
        const schedule = await syncDocument(Schedule_js_1.Schedule, {
            doctorId: doctorDocs.get(seed.doctorKey)?._id,
            title: seed.title,
            scheduledate: seed.date,
            scheduletime: seed.time,
        }, {
            doctorId: doctorDocs.get(seed.doctorKey)?._id,
            title: seed.title,
            scheduledate: seed.date,
            scheduletime: seed.time,
            nop: seed.nop,
        });
        scheduleDocs.set(seed.key, schedule);
    }
    const appointmentSeeds = [
        { key: 'appointment-upcoming', patientKey: 'patient.john', scheduleKey: 'cardiology-session', apponum: 1, appodate: uniqueDate(2026, 5, 28), status: 'scheduled' },
        { key: 'appointment-completed', patientKey: 'patient.maya', scheduleKey: 'neurology-session', apponum: 2, appodate: uniqueDate(2026, 5, 21), status: 'completed' },
        { key: 'appointment-cancelled', patientKey: 'patient.rahul', scheduleKey: 'orthopedics-session', apponum: 3, appodate: uniqueDate(2026, 5, 22), status: 'cancelled' },
        { key: 'appointment-checkedin', patientKey: 'patient.ida', scheduleKey: 'pediatrics-session', apponum: 1, appodate: uniqueDate(2026, 5, 23), status: 'checked_in' },
        { key: 'appointment-noshow', patientKey: 'patient.john', scheduleKey: 'general-session', apponum: 4, appodate: uniqueDate(2026, 5, 24), status: 'no_show' },
    ];
    const appointmentDocs = new Map();
    for (const seed of appointmentSeeds) {
        const appointment = await syncDocument(Appointment_js_1.Appointment, {
            patientId: patientDocs.get(seed.patientKey)?._id,
            scheduleId: scheduleDocs.get(seed.scheduleKey)?._id,
            apponum: seed.apponum,
        }, {
            patientId: patientDocs.get(seed.patientKey)?._id,
            scheduleId: scheduleDocs.get(seed.scheduleKey)?._id,
            apponum: seed.apponum,
            appodate: seed.appodate,
            status: seed.status,
        });
        appointmentDocs.set(seed.key, appointment);
    }
    const emrSeeds = [
        {
            patientKey: 'patient.maya',
            doctorKey: 'doctor.neurology',
            departmentKey: 'neurology',
            encounterType: 'opd',
            diagnoses: ['Migraine with aura', 'Vitamin D deficiency'],
            prescriptions: [{ medicineName: 'Vitamin D3 60k UI', dosage: '1 tablet weekly', duration: '8 Weeks', instructions: 'Take after food' }],
            allergies: ['Penicillin'],
            vaccinations: ['Influenza Vaccine', 'COVID-19 Booster'],
            clinicalNotes: 'Patient presented with recurring headaches and mild photophobia. Rest and hydration advised.',
            followUpDate: uniqueDate(2026, 6, 12),
            recordedAt: uniqueDate(2026, 5, 21),
        },
        {
            patientKey: 'patient.john',
            doctorKey: 'doctor.cardiology',
            departmentKey: 'cardiology',
            encounterType: 'follow_up',
            diagnoses: ['Essential hypertension'],
            prescriptions: [{ medicineName: 'Amlodipine 5mg', dosage: '1 tablet daily', duration: '30 Days', instructions: 'Monitor blood pressure daily' }],
            allergies: ['Sulfa drugs'],
            vaccinations: ['Hepatitis B'],
            clinicalNotes: 'Follow-up consultation after elevated BP readings. Diet and exercise counseling provided.',
            followUpDate: uniqueDate(2026, 6, 15),
            recordedAt: uniqueDate(2026, 5, 22),
        },
        {
            patientKey: 'patient.rahul',
            doctorKey: 'doctor.orthopedics',
            departmentKey: 'orthopedics',
            encounterType: 'ipd',
            diagnoses: ['Closed fracture of radius'],
            prescriptions: [{ medicineName: 'Ibuprofen 400mg', dosage: '1 tablet twice daily', duration: '7 Days', instructions: 'Take with meals' }],
            allergies: [],
            vaccinations: ['Tetanus'],
            clinicalNotes: 'Post-surgery inpatient observation with limb elevation and pain monitoring.',
            followUpDate: uniqueDate(2026, 6, 18),
            recordedAt: uniqueDate(2026, 5, 23),
        },
    ];
    const emrDocs = new Map();
    for (const seed of emrSeeds) {
        const record = await syncDocument(EMRRecord_js_1.EMRRecord, {
            patientId: userDocs.get(seed.patientKey)?._id,
            doctorId: userDocs.get(seed.doctorKey)?._id,
            recordedAt: seed.recordedAt,
        }, {
            patientId: userDocs.get(seed.patientKey)?._id,
            doctorId: userDocs.get(seed.doctorKey)?._id,
            departmentId: departmentDocs.get(seed.departmentKey)?._id,
            encounterType: seed.encounterType,
            diagnoses: seed.diagnoses,
            prescriptions: seed.prescriptions,
            allergies: seed.allergies,
            vaccinations: seed.vaccinations,
            clinicalNotes: seed.clinicalNotes,
            followUpDate: seed.followUpDate,
            recordedAt: seed.recordedAt,
        });
        emrDocs.set(`${seed.patientKey}-${seed.doctorKey}`, record);
    }
    const labRequestSeeds = [
        {
            key: 'labrequest-cbc',
            patientKey: 'patient.john',
            doctorKey: 'doctor.cardiology',
            testName: 'Complete Blood Count (CBC)',
            status: 'completed',
            sampleDetails: 'Fasting blood sample collected in EDTA tube',
            resultText: 'Hemoglobin 14.2 g/dL. WBC within normal range.',
            reportFileUrl: 'https://reports.click2cure.example/cbc-001.pdf',
            requestedDate: uniqueDate(2026, 5, 20),
            completedDate: uniqueDate(2026, 5, 21),
        },
        {
            key: 'labrequest-fbs',
            patientKey: 'patient.maya',
            doctorKey: 'doctor.neurology',
            testName: 'Fasting Blood Sugar (FBS)',
            status: 'sample_collected',
            sampleDetails: 'Morning fasting blood sample',
            resultText: '',
            reportFileUrl: '',
            requestedDate: uniqueDate(2026, 5, 24),
            completedDate: null,
        },
        {
            key: 'labrequest-lipid',
            patientKey: 'patient.rahul',
            doctorKey: 'doctor.cardiology',
            testName: 'Lipid Profile',
            status: 'pending',
            sampleDetails: 'Lipid panel blood draw requested',
            resultText: '',
            reportFileUrl: '',
            requestedDate: uniqueDate(2026, 5, 25),
            completedDate: null,
        },
    ];
    const labTestDocs = new Map();
    for (const labTest of labTestSeeds) {
        const doc = await syncDocument(LabTest_js_1.LabTest, { testName: labTest.testName }, labTest);
        labTestDocs.set(labTest.testName, doc);
    }
    for (const seed of labRequestSeeds) {
        await syncDocument(LabRequest_js_1.LabRequest, {
            patientId: userDocs.get(seed.patientKey)?._id,
            doctorId: userDocs.get(seed.doctorKey)?._id,
            testId: labTestDocs.get(seed.testName)?._id,
            requestedDate: seed.requestedDate,
        }, {
            patientId: userDocs.get(seed.patientKey)?._id,
            doctorId: userDocs.get(seed.doctorKey)?._id,
            testId: labTestDocs.get(seed.testName)?._id,
            status: seed.status,
            sampleDetails: seed.sampleDetails,
            resultText: seed.resultText || undefined,
            reportFileUrl: seed.reportFileUrl || undefined,
            technicianId: seed.status === 'completed' ? userDocs.get('labtech.main')?._id : null,
            requestedDate: seed.requestedDate,
            completedDate: seed.completedDate,
        });
    }
    const inpatientSeed = await syncDocument(IPDAdmission_js_1.IPDAdmission, {
        patientId: userDocs.get('patient.rahul')?._id,
        bedId: bedDocs.get('B-201A')?._id,
        admittedBy: userDocs.get('nurse.emergency')?._id,
    }, {
        patientId: userDocs.get('patient.rahul')?._id,
        bedId: bedDocs.get('B-201A')?._id,
        admittedBy: userDocs.get('nurse.emergency')?._id,
        attendingDoctorId: userDocs.get('doctor.orthopedics')?._id,
        admissionDate: uniqueDate(2026, 5, 20),
        dischargeDate: null,
        dischargeSummary: '',
        status: 'admitted',
        treatmentStatus: 'under_treatment',
        treatmentNotes: ['Initial stabilization completed in emergency ward.', 'Physiotherapy assessment scheduled.'],
    });
    await syncDocument(PurchaseOrder_js_1.PurchaseOrder, { orderNumber: 'PO-2026-0001' }, {
        orderNumber: 'PO-2026-0001',
        supplierName: 'MediSource Distributors',
        supplierId: supplierDocs.get('MediSource Distributors')?._id,
        departmentId: departmentDocs.get('general-medicine')?._id,
        createdBy: userDocs.get('pharmacist.main')?._id,
        items: [
            { medicineId: medicineDocs.get('BAT-101')?._id, requestedQuantity: 200, receivedQuantity: 200, unitCost: 1.2 },
            { medicineId: medicineDocs.get('BAT-104')?._id, requestedQuantity: 100, receivedQuantity: 50, unitCost: 2.0 },
        ],
        status: 'partial',
        expectedDeliveryDate: uniqueDate(2026, 6, 2),
        receivedAt: uniqueDate(2026, 5, 27),
        notes: 'Initial pharmacy replenishment order',
    });
    await syncDocument(PurchaseOrder_js_1.PurchaseOrder, { orderNumber: 'PO-2026-0002' }, {
        orderNumber: 'PO-2026-0002',
        supplierName: 'Apex Healthcare Supplies',
        supplierId: supplierDocs.get('Apex Healthcare Supplies')?._id,
        departmentId: departmentDocs.get('cardiology')?._id,
        createdBy: userDocs.get('pharmacist.main')?._id,
        items: [
            { medicineId: medicineDocs.get('BAT-102')?._id, requestedQuantity: 150, receivedQuantity: 150, unitCost: 4.5 },
        ],
        status: 'received',
        expectedDeliveryDate: uniqueDate(2026, 6, 5),
        receivedAt: uniqueDate(2026, 5, 28),
        notes: 'Antibiotic stock replenishment',
    });
    await syncDocument(StockMovement_js_1.StockMovement, {
        medicineId: medicineDocs.get('BAT-101')?._id,
        movementType: 'purchase',
        referenceId: 'PO-2026-0001',
    }, {
        medicineId: medicineDocs.get('BAT-101')?._id,
        movementType: 'purchase',
        quantity: 200,
        referenceType: 'purchase_order',
        referenceId: 'PO-2026-0001',
        performedBy: userDocs.get('pharmacist.main')?._id,
        notes: 'Restocked Paracetamol',
    });
    await syncDocument(StockMovement_js_1.StockMovement, {
        medicineId: medicineDocs.get('BAT-103')?._id,
        movementType: 'expiry',
        referenceId: 'seed-expiry',
    }, {
        medicineId: medicineDocs.get('BAT-103')?._id,
        movementType: 'expiry',
        quantity: -20,
        referenceType: 'seed_expiry_adjustment',
        referenceId: 'seed-expiry',
        performedBy: userDocs.get('pharmacist.main')?._id,
        notes: 'Expired stock removed from inventory for demo data',
    });
    await syncDocument(Bill_js_1.Bill, { patientId: userDocs.get('patient.maya')?._id, sourceModule: 'opd' }, {
        patientId: userDocs.get('patient.maya')?._id,
        billingDate: uniqueDate(2026, 5, 21),
        sourceModule: 'opd',
        items: [
            { description: 'OPD consultation', amount: 500 },
            { description: 'Vital monitoring', amount: 150 },
        ],
        tax: 0,
        discount: 0,
        totalAmount: 650,
        insuranceClaimId: null,
        status: 'paid',
        paymentMethod: 'cash',
    });
    await syncDocument(PharmacyBill_js_1.PharmacyBill, { pharmacistId: userDocs.get('pharmacist.main')?._id, totalAmount: 0 }, {
        patientId: userDocs.get('patient.john')?._id,
        pharmacistId: userDocs.get('pharmacist.main')?._id,
        items: [
            { medicineId: medicineDocs.get('BAT-101')?._id, quantity: 10, price: 2.5 },
            { medicineId: medicineDocs.get('BAT-104')?._id, quantity: 5, price: 5.0 },
        ],
        totalAmount: 50,
        paymentStatus: 'paid',
    });
    await syncDocument(Insurance_js_1.Insurance, { policyNumber: 'POL-10001' }, {
        patientId: userDocs.get('patient.rahul')?._id,
        providerName: 'HealthSure Insurance',
        policyNumber: 'POL-10001',
        coverageAmount: 500000,
        claimedAmount: 25000,
        status: 'active',
    });
    await syncDocument(Ambulance_js_1.Ambulance, { vehicleNumber: 'AMB-1001' }, {
        vehicleNumber: 'AMB-1001',
        status: 'available',
        driverName: 'Ravi Kumar',
        driverTel: '0799991111',
        type: 'advanced',
    });
    await syncDocument(Ambulance_js_1.Ambulance, { vehicleNumber: 'AMB-1002' }, {
        vehicleNumber: 'AMB-1002',
        status: 'busy',
        driverName: 'Imran Khan',
        driverTel: '0799992222',
        type: 'basic',
    });
    await syncDocument(Asset_js_1.Asset, { serialNumber: 'ASSET-ECG-001' }, {
        name: 'ECG Machine',
        serialNumber: 'ASSET-ECG-001',
        status: 'active',
        category: 'medical',
        acquisitionDate: uniqueDate(2024, 3, 18),
        warrantyExpiry: uniqueDate(2027, 3, 18),
    });
    await syncDocument(Asset_js_1.Asset, { serialNumber: 'ASSET-IT-100' }, {
        name: 'Hospital Workstation',
        serialNumber: 'ASSET-IT-100',
        status: 'repairing',
        category: 'it',
        acquisitionDate: uniqueDate(2025, 2, 10),
        warrantyExpiry: uniqueDate(2028, 2, 10),
    });
    const notifications = [
        { userKey: 'doctor.cardiology', message: 'New appointment has been scheduled for Cardiology OPD.', type: 'reminder' },
        { userKey: 'pharmacist.main', message: 'Paracetamol stock is below reorder threshold.', type: 'alert' },
        { userKey: 'labtech.main', message: 'CBC report approved for patient John Doe.', type: 'general' },
        { userKey: 'patient.maya', message: 'Your lab sample has been collected and is being processed.', type: 'reminder' },
    ];
    for (const notification of notifications) {
        await syncDocument(Notification_js_1.Notification, {
            userId: userDocs.get(notification.userKey)?._id,
            message: notification.message,
        }, {
            userId: userDocs.get(notification.userKey)?._id,
            message: notification.message,
            type: notification.type,
            read: false,
        });
    }
    const auditSeeds = [
        { userKey: 'superadmin', action: 'LOGIN', module: 'AUTH', details: 'Super admin logged into the system.', ipAddress: '127.0.0.1' },
        { userKey: 'admin.cardiology', action: 'CREATE_USER', module: 'RBAC', details: 'Created Cardiology department staff account.', ipAddress: '127.0.0.1' },
        { userKey: 'admin.neurology', action: 'ROLE_ASSIGN', module: 'RBAC', details: 'Assigned Neurology department permissions.', ipAddress: '127.0.0.1' },
        { userKey: 'receptionist.frontdesk', action: 'APPOINTMENT_UPDATE', module: 'APPOINTMENT', details: 'Updated patient appointment status.', ipAddress: '127.0.0.1' },
        { userKey: 'doctor.cardiology', action: 'PRESCRIPTION_CREATE', module: 'EMR', details: 'Generated consultation prescription for John Doe.', ipAddress: '127.0.0.1' },
    ];
    for (const seed of auditSeeds) {
        await syncDocument(AuditLog_js_1.AuditLog, {
            action: seed.action,
            module: seed.module,
            details: seed.details,
        }, {
            userId: userDocs.get(seed.userKey)?._id,
            action: seed.action,
            module: seed.module,
            details: seed.details,
            ipAddress: seed.ipAddress,
            timestamp: new Date(),
        });
    }
    console.log('Seed summary:');
    console.log(`  Permissions: ${permissionSeeds.length}`);
    console.log(`  Roles: ${roleSeeds.length}`);
    console.log(`  Users: ${roleUserSeeds.length}`);
    console.log(`  Departments: ${departmentSeeds.length}`);
    console.log(`  Doctors: ${doctorSeeds.length}`);
    console.log(`  Patients: ${patientSeeds.length}`);
    console.log(`  Wards: ${wards.length}`);
    console.log(`  Beds: ${bedSeeds.length}`);
    console.log(`  Appointments: ${appointmentSeeds.length}`);
    console.log(`  EMR records: ${emrSeeds.length}`);
    console.log(`  Lab requests: ${labRequestSeeds.length}`);
    console.log(`  System settings: ${systemSettings.length}`);
    console.log('Database seeding completed successfully.');
    await mongoose_1.default.disconnect();
};
doSeed().catch(async (error) => {
    console.error('Seeding error:', error);
    try {
        await mongoose_1.default.disconnect();
    }
    catch {
        // ignore disconnect errors
    }
    process.exit(1);
});
