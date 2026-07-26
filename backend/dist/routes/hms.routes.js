"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middlewares/auth.js");
const rbac_js_1 = require("../utils/rbac.js");
// Models
const Department_js_1 = __importDefault(require("../models/Department.js"));
const Staff_js_1 = __importDefault(require("../models/Staff.js"));
const Medicine_js_1 = __importDefault(require("../models/Medicine.js"));
const PharmacyBill_js_1 = __importDefault(require("../models/PharmacyBill.js"));
const LabTest_js_1 = __importDefault(require("../models/LabTest.js"));
const LabRequest_js_1 = __importDefault(require("../models/LabRequest.js"));
const EMRRecord_js_1 = __importDefault(require("../models/EMRRecord.js"));
const Ward_js_1 = __importDefault(require("../models/Ward.js"));
const Bed_js_1 = __importDefault(require("../models/Bed.js"));
const IPDAdmission_js_1 = __importDefault(require("../models/IPDAdmission.js"));
const Bill_js_1 = __importDefault(require("../models/Bill.js"));
const Insurance_js_1 = __importDefault(require("../models/Insurance.js"));
const Ambulance_js_1 = __importDefault(require("../models/Ambulance.js"));
const Asset_js_1 = __importDefault(require("../models/Asset.js"));
const AuditLog_js_1 = __importDefault(require("../models/AuditLog.js"));
const Notification_js_1 = __importDefault(require("../models/Notification.js"));
const User_js_1 = __importDefault(require("../models/User.js"));
const PurchaseOrder_js_1 = __importDefault(require("../models/PurchaseOrder.js"));
const StockMovement_js_1 = __importDefault(require("../models/StockMovement.js"));
const router = (0, express_1.Router)();
// Apply auth token validation globally to these advanced modules
router.use(auth_js_1.authenticateToken);
router.get('/permissions/matrix', (0, rbac_js_1.checkPermission)('manage_permissions'), async (_req, res) => {
    res.json({
        success: true,
        data: {
            roleHierarchy: rbac_js_1.roleHierarchy,
            rolePermissions: rbac_js_1.rolePermissions,
        },
    });
});
// ==========================================
// 1. DEPARTMENT MANAGEMENT
// ==========================================
router.get('/departments', (0, rbac_js_1.checkAnyPermission)('manage_departments', 'manage_staff', 'view_department_reports'), async (req, res) => {
    try {
        const list = await Department_js_1.default.find().populate('hod', 'email');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/departments', (0, rbac_js_1.checkPermission)('manage_departments'), async (req, res) => {
    try {
        const { name, description, hod } = req.body;
        const dept = await Department_js_1.default.create({ name, description, hod });
        await (0, rbac_js_1.logActivity)(req.user.id, 'CREATE_DEPARTMENT', 'Department', `Created department ${name}`);
        res.status(201).json({ success: true, data: dept });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.put('/departments/:id', (0, rbac_js_1.checkPermission)('manage_departments'), async (req, res) => {
    try {
        const { name, description, hod } = req.body;
        const dept = await Department_js_1.default.findByIdAndUpdate(req.params.id, { name, description, hod }, { new: true });
        await (0, rbac_js_1.logActivity)(req.user.id, 'UPDATE_DEPARTMENT', 'Department', `Updated department ID ${req.params.id}`);
        res.json({ success: true, data: dept });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.delete('/departments/:id', (0, rbac_js_1.checkPermission)('manage_departments'), async (req, res) => {
    try {
        await Department_js_1.default.findByIdAndDelete(req.params.id);
        await (0, rbac_js_1.logActivity)(req.user.id, 'DELETE_DEPARTMENT', 'Department', `Deleted department ID ${req.params.id}`);
        res.json({ success: true, message: 'Department removed' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// ==========================================
// 2. STAFF MANAGEMENT
// ==========================================
router.get('/staff', (0, rbac_js_1.checkAnyPermission)('manage_staff', 'manage_departments'), async (req, res) => {
    try {
        const list = await Staff_js_1.default.find().populate('userId', 'email role').populate('departmentId', 'name');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/staff', (0, rbac_js_1.checkPermission)('manage_staff'), async (req, res) => {
    try {
        const { email, password, name, nic, tel, role, departmentId } = req.body;
        const allowedStaffRoles = ['admin', 'nurse', 'receptionist', 'pharmacist', 'labtech'];
        if (!allowedStaffRoles.includes(role) && role !== 'superadmin') {
            return res.status(400).json({ success: false, message: 'Invalid staff role selected' });
        }
        if (!(0, rbac_js_1.canManageRole)(req.user.role, role)) {
            return res.status(403).json({ success: false, message: 'Cannot create a user with equal or higher privilege.' });
        }
        // Create user credentials
        const existingUser = await User_js_1.default.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }
        const newUser = await User_js_1.default.create({ email, password, role });
        const newStaff = await Staff_js_1.default.create({
            userId: newUser._id,
            name,
            nic,
            tel,
            role,
            departmentId: departmentId || null,
        });
        await (0, rbac_js_1.logActivity)(req.user.id, 'CREATE_STAFF', 'Staff', `Created staff member ${name} with role ${role}`);
        res.status(201).json({ success: true, data: newStaff });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
// ==========================================
// 3. PHARMACY MANAGEMENT (Inventory & Billing)
// ==========================================
router.get('/pharmacy/inventory', (0, rbac_js_1.checkAnyPermission)('manage_medicine_inventory', 'process_prescriptions', 'generate_pharmacy_bills'), async (_req, res) => {
    try {
        const list = await Medicine_js_1.default.find().sort({ expiryDate: 1, name: 1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/pharmacy/inventory', (0, rbac_js_1.checkPermission)('manage_medicine_inventory'), async (req, res) => {
    try {
        const item = await Medicine_js_1.default.create(req.body);
        await (0, rbac_js_1.logActivity)(req.user.id, 'ADD_MEDICINE', 'Pharmacy', `Added medicine batch for ${req.body.name}`);
        res.status(201).json({ success: true, data: item });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.put('/pharmacy/inventory/:id', (0, rbac_js_1.checkPermission)('manage_medicine_inventory'), async (req, res) => {
    try {
        const item = await Medicine_js_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (item && typeof req.body.quantity === 'number') {
            await StockMovement_js_1.default.create({
                medicineId: item._id,
                movementType: 'adjustment',
                quantity: req.body.quantity,
                referenceType: 'inventory_update',
                referenceId: item._id.toString(),
                performedBy: req.user.id,
                notes: 'Inventory quantity updated through pharmacy dashboard',
            });
        }
        res.json({ success: true, data: item });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.delete('/pharmacy/inventory/:id', (0, rbac_js_1.checkPermission)('manage_medicine_inventory'), async (req, res) => {
    try {
        await Medicine_js_1.default.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Medicine removed from inventory' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.get('/pharmacy/purchase-orders', (0, rbac_js_1.checkPermission)('create_purchase_orders'), async (_req, res) => {
    try {
        const list = await PurchaseOrder_js_1.default.find().populate('createdBy', 'email role').populate('items.medicineId', 'name batchNumber expiryDate quantity');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/pharmacy/purchase-orders', (0, rbac_js_1.checkPermission)('create_purchase_orders'), async (req, res) => {
    try {
        const orderNumber = req.body.orderNumber || `PO-${Date.now()}`;
        const order = await PurchaseOrder_js_1.default.create({
            ...req.body,
            orderNumber,
            createdBy: req.user.id,
            status: req.body.status || 'draft',
        });
        await (0, rbac_js_1.logActivity)(req.user.id, 'CREATE_PURCHASE_ORDER', 'Pharmacy', `Created purchase order ${orderNumber}`);
        res.status(201).json({ success: true, data: order });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.post('/pharmacy/stock-movements', (0, rbac_js_1.checkPermission)('manage_stock_movements'), async (req, res) => {
    try {
        const movement = await StockMovement_js_1.default.create({
            ...req.body,
            performedBy: req.user.id,
        });
        res.status(201).json({ success: true, data: movement });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/pharmacy/expiries', (0, rbac_js_1.checkPermission)('track_medicine_expiry'), async (_req, res) => {
    try {
        const today = new Date();
        const threshold = new Date();
        threshold.setDate(today.getDate() + 90);
        const list = await Medicine_js_1.default.find({
            expiryDate: { $lte: threshold },
            isActive: true,
        }).sort({ expiryDate: 1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/pharmacy/billing', (0, rbac_js_1.checkPermission)('generate_pharmacy_bills'), async (req, res) => {
    try {
        const { patientId, items } = req.body;
        let total = 0;
        // Deduct inventory quantities
        for (const item of items) {
            const med = await Medicine_js_1.default.findById(item.medicineId);
            if (!med || med.quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock or invalid ID for medicine: ${med?.name || item.medicineId}`,
                });
            }
            med.quantity -= item.quantity;
            await med.save();
            await StockMovement_js_1.default.create({
                medicineId: med._id,
                movementType: 'sale',
                quantity: -item.quantity,
                referenceType: 'pharmacy_bill',
                referenceId: req.body.invoiceNumber || 'pharmacy-sale',
                performedBy: req.user.id,
                notes: `Dispensed ${item.quantity} ${med.unit || 'units'} from pharmacy billing`,
            });
            total += item.quantity * item.price;
        }
        const bill = await PharmacyBill_js_1.default.create({
            patientId: patientId || null,
            pharmacistId: req.user.id,
            items,
            totalAmount: total,
            paymentStatus: 'paid',
        });
        await (0, rbac_js_1.logActivity)(req.user.id, 'PHARMACY_SALE', 'Pharmacy', `Generated pharmacy sale bill ID ${bill._id} totaling Rs. ${total}`);
        res.status(201).json({ success: true, data: bill });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/pharmacy/billing', async (req, res) => {
    try {
        const list = await PharmacyBill_js_1.default.find()
            .populate('patientId', 'email')
            .populate('pharmacistId', 'email')
            .populate('items.medicineId', 'name');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// ==========================================
// 4. LABORATORY MANAGEMENT
// ==========================================
router.get('/lab/tests', (0, rbac_js_1.checkAnyPermission)('request_lab_tests', 'manage_lab_samples', 'view_lab_result_history'), async (_req, res) => {
    try {
        const list = await LabTest_js_1.default.find();
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/lab/tests', (0, rbac_js_1.checkPermission)('manage_all_hospitals'), async (req, res) => {
    try {
        const item = await LabTest_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: item });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.post('/lab/requests', (0, rbac_js_1.checkPermission)('request_lab_tests'), async (req, res) => {
    try {
        const { patientId, testId, sampleDetails } = req.body;
        const request = await LabRequest_js_1.default.create({
            patientId,
            doctorId: req.user.id,
            testId,
            sampleDetails,
            status: 'pending',
        });
        res.status(201).json({ success: true, data: request });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/lab/requests', (0, rbac_js_1.checkAnyPermission)('view_assigned_test_requests', 'request_lab_tests', 'manage_lab_samples', 'view_lab_result_history'), async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'patient') {
            filter.patientId = req.user.id;
        }
        else if (req.user.role === 'doctor') {
            filter.doctorId = req.user.id;
        }
        const list = await LabRequest_js_1.default.find(filter)
            .populate('patientId', 'email')
            .populate('doctorId', 'email')
            .populate('testId', 'testName cost');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.put('/lab/requests/:id', (0, rbac_js_1.checkPermission)('upload_test_results'), async (req, res) => {
    try {
        const { status, resultText, reportFileUrl } = req.body;
        const request = await LabRequest_js_1.default.findByIdAndUpdate(req.params.id, {
            status,
            resultText,
            reportFileUrl,
            technicianId: req.user.id,
            completedDate: status === 'completed' ? new Date() : null,
        }, { new: true });
        if (request && status === 'sample_collected') {
            request.sampleCollectedAt = request.sampleCollectedAt || new Date();
            request.sampleCollectedBy = req.user.id;
            await request.save();
        }
        res.json({ success: true, data: request });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.post('/lab/requests/:id/sample', (0, rbac_js_1.checkPermission)('manage_lab_samples'), async (req, res) => {
    try {
        const request = await LabRequest_js_1.default.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ success: false, message: 'Lab request not found' });
        }
        request.status = 'sample_collected';
        request.sampleCollectedAt = new Date();
        request.sampleCollectedBy = req.user.id;
        if (req.body.sampleDetails) {
            request.sampleDetails = req.body.sampleDetails;
        }
        await request.save();
        res.json({ success: true, data: request });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/lab/results/history/:patientId', async (req, res) => {
    try {
        if (req.user.role === 'patient' && req.user.id !== req.params.patientId) {
            return res.status(403).json({ success: false, message: 'Forbidden access to lab result history' });
        }
        if (req.user.role !== 'patient' && !(0, rbac_js_1.hasPermission)(req.user.role, 'view_lab_result_history')) {
            return res.status(403).json({ success: false, message: 'Forbidden access to lab result history' });
        }
        const list = await LabRequest_js_1.default.find({ patientId: req.params.patientId, status: 'completed' })
            .populate('doctorId', 'email')
            .populate('technicianId', 'email')
            .populate('testId', 'testName cost')
            .sort({ completedDate: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// ==========================================
// 5. ELECTRONIC MEDICAL RECORDS (EMR)
// ==========================================
router.get('/emr/:patientId', async (req, res) => {
    try {
        // Patients can only view their own EMR
        if (req.user.role === 'patient' && req.user.id !== req.params.patientId) {
            return res.status(403).json({ success: false, message: 'Forbidden access to EMR records' });
        }
        if (req.user.role !== 'patient' && !(0, rbac_js_1.hasPermission)(req.user.role, 'view_patient_medical_history')) {
            return res.status(403).json({ success: false, message: 'Forbidden access to EMR records' });
        }
        const list = await EMRRecord_js_1.default.find({ patientId: req.params.patientId })
            .populate('doctorId', 'email')
            .populate('departmentId', 'name')
            .sort({ recordedAt: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/emr', (0, rbac_js_1.checkPermission)('create_consultation_notes'), async (req, res) => {
    try {
        const { patientId, diagnoses, prescriptions, allergies, vaccinations, clinicalNotes, departmentId, encounterType, followUpDate } = req.body;
        const record = await EMRRecord_js_1.default.create({
            patientId,
            doctorId: req.user.id,
            departmentId: departmentId || null,
            encounterType: encounterType || 'opd',
            diagnoses,
            prescriptions,
            allergies,
            vaccinations,
            clinicalNotes,
            followUpDate: followUpDate || null,
        });
        await (0, rbac_js_1.logActivity)(req.user.id, 'RECORD_EMR', 'EMR', `Logged clinical diagnosis record for patient ID ${patientId}`);
        res.status(201).json({ success: true, data: record });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
// ==========================================
// 6. INPATIENT (IPD) MANAGEMENT (Admission, Wards & Beds)
// ==========================================
router.get('/ipd/wards', (0, rbac_js_1.checkAnyPermission)('manage_bed_assignments', 'manage_ipd_wards'), async (_req, res) => {
    try {
        const list = await Ward_js_1.default.find().populate('departmentId', 'name');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/ipd/wards', (0, rbac_js_1.checkPermission)('manage_ipd_wards'), async (req, res) => {
    try {
        const ward = await Ward_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: ward });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/ipd/beds', (0, rbac_js_1.checkAnyPermission)('manage_bed_assignments', 'manage_ipd_beds'), async (_req, res) => {
    try {
        const list = await Bed_js_1.default.find().populate('wardId', 'wardNumber wardType');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/ipd/beds', (0, rbac_js_1.checkPermission)('manage_ipd_beds'), async (req, res) => {
    try {
        const bed = await Bed_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: bed });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.post('/ipd/admissions', (0, rbac_js_1.checkPermission)('manage_bed_assignments'), async (req, res) => {
    try {
        const { patientId, bedId, treatmentNotes, attendingDoctorId } = req.body;
        // Check if bed is available
        const bed = await Bed_js_1.default.findById(bedId);
        if (!bed || bed.status !== 'available') {
            return res.status(400).json({ success: false, message: 'Bed is occupied or under maintenance' });
        }
        bed.status = 'occupied';
        await bed.save();
        const admission = await IPDAdmission_js_1.default.create({
            patientId,
            bedId,
            admittedBy: req.user.id,
            attendingDoctorId: attendingDoctorId || null,
            treatmentNotes: treatmentNotes ? [treatmentNotes] : [],
            treatmentStatus: 'admitted',
        });
        await (0, rbac_js_1.logActivity)(req.user.id, 'IPD_ADMIT', 'IPD', `Admitted patient ID ${patientId} to bed ${bed.bedNumber}`);
        res.status(201).json({ success: true, data: admission });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.put('/ipd/admissions/:id/discharge', (0, rbac_js_1.checkPermission)('manage_bed_assignments'), async (req, res) => {
    try {
        const { dischargeSummary } = req.body;
        const admission = await IPDAdmission_js_1.default.findById(req.params.id);
        if (!admission || admission.status === 'discharged') {
            return res.status(400).json({ success: false, message: 'Admission is invalid or already discharged' });
        }
        admission.status = 'discharged';
        admission.dischargeDate = new Date();
        admission.dischargeSummary = dischargeSummary;
        admission.treatmentStatus = 'discharged';
        await admission.save();
        // Release Bed
        const bed = await Bed_js_1.default.findById(admission.bedId);
        if (bed) {
            bed.status = 'available';
            await bed.save();
        }
        await (0, rbac_js_1.logActivity)(req.user.id, 'IPD_DISCHARGE', 'IPD', `Discharged patient from admission ID ${req.params.id}`);
        res.json({ success: true, data: admission });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.post('/ipd/admissions/:id/notes', (0, rbac_js_1.checkAnyPermission)('manage_bed_assignments', 'track_ipd_treatment'), async (req, res) => {
    try {
        const admission = await IPDAdmission_js_1.default.findById(req.params.id);
        if (!admission) {
            return res.status(404).json({ success: false, message: 'Admission not found' });
        }
        const { note, treatmentStatus } = req.body;
        if (note) {
            admission.treatmentNotes.push(note);
        }
        if (treatmentStatus) {
            admission.treatmentStatus = treatmentStatus;
        }
        await admission.save();
        await (0, rbac_js_1.logActivity)(req.user.id, 'UPDATE_IPD_TREATMENT', 'IPD', `Updated admission ${req.params.id}`);
        res.json({ success: true, data: admission });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/ipd/admissions', (0, rbac_js_1.checkAnyPermission)('manage_bed_assignments', 'track_ipd_treatment', 'manage_ipd_wards'), async (_req, res) => {
    try {
        const list = await IPDAdmission_js_1.default.find()
            .populate('patientId', 'email')
            .populate('bedId')
            .populate('attendingDoctorId', 'email')
            .populate('admittedBy', 'email');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
// ==========================================
// 7. BILLING, INSURANCE, AMBULANCE, ASSETS
// ==========================================
router.get('/billing', async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'patient') {
            filter.patientId = req.user.id;
        }
        else if (!(0, rbac_js_1.hasPermission)(req.user.role, 'manage_billing') && !(0, rbac_js_1.hasPermission)(req.user.role, 'manage_all_hospitals')) {
            return res.status(403).json({ success: false, message: 'Forbidden access to billing records' });
        }
        const list = await Bill_js_1.default.find(filter).populate('patientId', 'email');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/billing', (0, rbac_js_1.checkPermission)('manage_billing'), async (req, res) => {
    try {
        const bill = await Bill_js_1.default.create({ ...req.body, sourceModule: req.body.sourceModule || 'general' });
        await (0, rbac_js_1.logActivity)(req.user.id, 'CREATE_BILL', 'Billing', `Created bill ${bill._id}`);
        res.status(201).json({ success: true, data: bill });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/insurance', async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'patient') {
            filter.patientId = req.user.id;
        }
        else if (!(0, rbac_js_1.hasPermission)(req.user.role, 'manage_insurance') && !(0, rbac_js_1.hasPermission)(req.user.role, 'manage_all_hospitals')) {
            return res.status(403).json({ success: false, message: 'Forbidden access to insurance records' });
        }
        const list = await Insurance_js_1.default.find(filter).populate('patientId', 'email');
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/insurance', (0, rbac_js_1.checkPermission)('manage_insurance'), async (req, res) => {
    try {
        const ins = await Insurance_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: ins });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/ambulance', (0, rbac_js_1.checkAnyPermission)('manage_ambulance', 'manage_departments', 'manage_staff'), async (_req, res) => {
    try {
        const list = await Ambulance_js_1.default.find();
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/ambulance', (0, rbac_js_1.checkPermission)('manage_ambulance'), async (req, res) => {
    try {
        const amb = await Ambulance_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: amb });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
router.get('/assets', (0, rbac_js_1.checkAnyPermission)('manage_assets', 'manage_system_configurations', 'view_reports_dashboard'), async (_req, res) => {
    try {
        const list = await Asset_js_1.default.find();
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.post('/assets', (0, rbac_js_1.checkPermission)('manage_assets'), async (req, res) => {
    try {
        const asset = await Asset_js_1.default.create(req.body);
        res.status(201).json({ success: true, data: asset });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
// ==========================================
// 8. AUDIT LOGS & NOTIFICATIONS
// ==========================================
router.get('/audit-logs', (0, rbac_js_1.checkPermission)('view_audit_logs'), async (req, res) => {
    try {
        const list = await AuditLog_js_1.default.find().populate('userId', 'email role').sort({ timestamp: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.get('/notifications', async (req, res) => {
    try {
        const list = await Notification_js_1.default.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
router.put('/notifications/:id/read', async (req, res) => {
    try {
        const notification = await Notification_js_1.default.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { read: true }, { new: true });
        res.json({ success: true, data: notification });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});
exports.default = router;
