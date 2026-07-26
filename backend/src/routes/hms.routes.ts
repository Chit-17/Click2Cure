import { Router, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middlewares/auth.js';
import {
  checkPermission,
  checkAnyPermission,
  hasPermission,
  canManageRole,
  logActivity,
  roleHierarchy,
  rolePermissions,
  Permission,
  UserRole,
} from '../utils/rbac.js';

// Models
import Department from '../models/Department.js';
import Staff from '../models/Staff.js';
import Medicine from '../models/Medicine.js';
import PharmacyBill from '../models/PharmacyBill.js';
import LabTest from '../models/LabTest.js';
import LabRequest from '../models/LabRequest.js';
import EMRRecord from '../models/EMRRecord.js';
import Ward from '../models/Ward.js';
import Bed from '../models/Bed.js';
import IPDAdmission from '../models/IPDAdmission.js';
import Bill from '../models/Bill.js';
import Insurance from '../models/Insurance.js';
import Ambulance from '../models/Ambulance.js';
import Asset from '../models/Asset.js';
import AuditLog from '../models/AuditLog.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import StockMovement from '../models/StockMovement.js';

const router = Router();

// Apply auth token validation globally to these advanced modules
router.use(authenticateToken as any);

router.get('/permissions/matrix', checkPermission('manage_permissions') as any, async (_req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    data: {
      roleHierarchy,
      rolePermissions,
    },
  });
});

// ==========================================
// 1. DEPARTMENT MANAGEMENT
// ==========================================
router.get('/departments', checkAnyPermission('manage_departments', 'manage_staff', 'view_department_reports') as any, async (req: AuthRequest, res: Response) => {
  try {
    const list = await Department.find().populate('hod', 'email');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/departments', checkPermission('manage_departments') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, hod } = req.body;
    const dept = await Department.create({ name, description, hod });
    await logActivity(req.user!.id, 'CREATE_DEPARTMENT', 'Department', `Created department ${name}`);
    res.status(201).json({ success: true, data: dept });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/departments/:id', checkPermission('manage_departments') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, hod } = req.body;
    const dept = await Department.findByIdAndUpdate(req.params.id, { name, description, hod }, { new: true });
    await logActivity(req.user!.id, 'UPDATE_DEPARTMENT', 'Department', `Updated department ID ${req.params.id}`);
    res.json({ success: true, data: dept });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/departments/:id', checkPermission('manage_departments') as any, async (req: AuthRequest, res: Response) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    await logActivity(req.user!.id, 'DELETE_DEPARTMENT', 'Department', `Deleted department ID ${req.params.id}`);
    res.json({ success: true, message: 'Department removed' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================================
// 2. STAFF MANAGEMENT
// ==========================================
router.get('/staff', checkAnyPermission('manage_staff', 'manage_departments') as any, async (req: AuthRequest, res: Response) => {
  try {
    const list = await Staff.find().populate('userId', 'email role').populate('departmentId', 'name');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/staff', checkPermission('manage_staff') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name, nic, tel, role, departmentId } = req.body;

    const allowedStaffRoles: UserRole[] = ['admin', 'nurse', 'receptionist', 'pharmacist', 'labtech'];
    if (!allowedStaffRoles.includes(role) && role !== 'superadmin') {
      return (res as any).status(400).json({ success: false, message: 'Invalid staff role selected' });
    }

    if (!canManageRole(req.user!.role as UserRole, role as UserRole)) {
      return (res as any).status(403).json({ success: false, message: 'Cannot create a user with equal or higher privilege.' });
    }

    // Create user credentials
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return (res as any).status(400).json({ success: false, message: 'Email already registered' });
    }

    const newUser = await User.create({ email, password, role });
    const newStaff = await Staff.create({
      userId: newUser._id,
      name,
      nic,
      tel,
      role,
      departmentId: departmentId || null,
    });

    await logActivity(req.user!.id, 'CREATE_STAFF', 'Staff', `Created staff member ${name} with role ${role}`);
    res.status(201).json({ success: true, data: newStaff });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});


// ==========================================
// 3. PHARMACY MANAGEMENT (Inventory & Billing)
// ==========================================
router.get('/pharmacy/inventory', checkAnyPermission('manage_medicine_inventory', 'process_prescriptions', 'generate_pharmacy_bills') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Medicine.find().sort({ expiryDate: 1, name: 1 });
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/pharmacy/inventory', checkPermission('manage_medicine_inventory') as any, async (req: AuthRequest, res: Response) => {
  try {
    const item = await Medicine.create(req.body);
    await logActivity(req.user!.id, 'ADD_MEDICINE', 'Pharmacy', `Added medicine batch for ${req.body.name}`);
    res.status(201).json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/pharmacy/inventory/:id', checkPermission('manage_medicine_inventory') as any, async (req: AuthRequest, res: Response) => {
  try {
    const item = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (item && typeof req.body.quantity === 'number') {
      await StockMovement.create({
        medicineId: item._id,
        movementType: 'adjustment',
        quantity: req.body.quantity,
        referenceType: 'inventory_update',
        referenceId: item._id.toString(),
        performedBy: req.user!.id,
        notes: 'Inventory quantity updated through pharmacy dashboard',
      });
    }
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/pharmacy/inventory/:id', checkPermission('manage_medicine_inventory') as any, async (req: AuthRequest, res: Response) => {
  try {
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Medicine removed from inventory' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/pharmacy/purchase-orders', checkPermission('create_purchase_orders') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await PurchaseOrder.find().populate('createdBy', 'email role').populate('items.medicineId', 'name batchNumber expiryDate quantity');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/pharmacy/purchase-orders', checkPermission('create_purchase_orders') as any, async (req: AuthRequest, res: Response) => {
  try {
    const orderNumber = req.body.orderNumber || `PO-${Date.now()}`;
    const order = await PurchaseOrder.create({
      ...req.body,
      orderNumber,
      createdBy: req.user!.id,
      status: req.body.status || 'draft',
    });
    await logActivity(req.user!.id, 'CREATE_PURCHASE_ORDER', 'Pharmacy', `Created purchase order ${orderNumber}`);
    res.status(201).json({ success: true, data: order });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/pharmacy/stock-movements', checkPermission('manage_stock_movements') as any, async (req: AuthRequest, res: Response) => {
  try {
    const movement = await StockMovement.create({
      ...req.body,
      performedBy: req.user!.id,
    });
    res.status(201).json({ success: true, data: movement });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/pharmacy/expiries', checkPermission('track_medicine_expiry') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    const threshold = new Date();
    threshold.setDate(today.getDate() + 90);

    const list = await Medicine.find({
      expiryDate: { $lte: threshold },
      isActive: true,
    }).sort({ expiryDate: 1 });

    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/pharmacy/billing', checkPermission('generate_pharmacy_bills') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, items } = req.body;
    let total = 0;

    // Deduct inventory quantities
    for (const item of items) {
      const med = await Medicine.findById(item.medicineId);
      if (!med || med.quantity < item.quantity) {
        return (res as any).status(400).json({
          success: false,
          message: `Insufficient stock or invalid ID for medicine: ${med?.name || item.medicineId}`,
        });
      }
      med.quantity -= item.quantity;
      await med.save();
      await StockMovement.create({
        medicineId: med._id,
        movementType: 'sale',
        quantity: -item.quantity,
        referenceType: 'pharmacy_bill',
        referenceId: req.body.invoiceNumber || 'pharmacy-sale',
        performedBy: req.user!.id,
        notes: `Dispensed ${item.quantity} ${med.unit || 'units'} from pharmacy billing`,
      });
      total += item.quantity * item.price;
    }

    const bill = await PharmacyBill.create({
      patientId: patientId || null,
      pharmacistId: req.user!.id,
      items,
      totalAmount: total,
      paymentStatus: 'paid',
    });

    await logActivity(req.user!.id, 'PHARMACY_SALE', 'Pharmacy', `Generated pharmacy sale bill ID ${bill._id} totaling Rs. ${total}`);
    res.status(201).json({ success: true, data: bill });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/pharmacy/billing', async (req: AuthRequest, res: Response) => {
  try {
    const list = await PharmacyBill.find()
      .populate('patientId', 'email')
      .populate('pharmacistId', 'email')
      .populate('items.medicineId', 'name');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================================
// 4. LABORATORY MANAGEMENT
// ==========================================
router.get('/lab/tests', checkAnyPermission('request_lab_tests', 'manage_lab_samples', 'view_lab_result_history') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await LabTest.find();
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/lab/tests', checkPermission('manage_all_hospitals') as any, async (req: AuthRequest, res: Response) => {
  try {
    const item = await LabTest.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/lab/requests', checkPermission('request_lab_tests') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, testId, sampleDetails } = req.body;
    const request = await LabRequest.create({
      patientId,
      doctorId: req.user!.id,
      testId,
      sampleDetails,
      status: 'pending',
    });
    res.status(201).json({ success: true, data: request });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/lab/requests', checkAnyPermission('view_assigned_test_requests', 'request_lab_tests', 'manage_lab_samples', 'view_lab_result_history') as any, async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {};
    if (req.user!.role === 'patient') {
      filter.patientId = req.user!.id;
    } else if (req.user!.role === 'doctor') {
      filter.doctorId = req.user!.id;
    }
    const list = await LabRequest.find(filter)
      .populate('patientId', 'email')
      .populate('doctorId', 'email')
      .populate('testId', 'testName cost');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/lab/requests/:id', checkPermission('upload_test_results') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { status, resultText, reportFileUrl } = req.body;
    const request = await LabRequest.findByIdAndUpdate(
      req.params.id,
      {
        status,
        resultText,
        reportFileUrl,
        technicianId: req.user!.id,
        completedDate: status === 'completed' ? new Date() : null,
      },
      { new: true }
    );
    if (request && status === 'sample_collected') {
      request.sampleCollectedAt = request.sampleCollectedAt || new Date();
      request.sampleCollectedBy = req.user!.id as any;
      await request.save();
    }
    res.json({ success: true, data: request });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/lab/requests/:id/sample', checkPermission('manage_lab_samples') as any, async (req: AuthRequest, res: Response) => {
  try {
    const request = await LabRequest.findById(req.params.id);
    if (!request) {
      return (res as any).status(404).json({ success: false, message: 'Lab request not found' });
    }

    request.status = 'sample_collected';
    request.sampleCollectedAt = new Date();
    request.sampleCollectedBy = req.user!.id as any;
    if (req.body.sampleDetails) {
      request.sampleDetails = req.body.sampleDetails;
    }
    await request.save();

    res.json({ success: true, data: request });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/lab/results/history/:patientId', async (req: AuthRequest, res: Response) => {
  try {
    if (req.user!.role === 'patient' && req.user!.id !== req.params.patientId) {
      return (res as any).status(403).json({ success: false, message: 'Forbidden access to lab result history' });
    }

    if (req.user!.role !== 'patient' && !hasPermission(req.user!.role as UserRole, 'view_lab_result_history')) {
      return (res as any).status(403).json({ success: false, message: 'Forbidden access to lab result history' });
    }

    const list = await LabRequest.find({ patientId: req.params.patientId, status: 'completed' })
      .populate('doctorId', 'email')
      .populate('technicianId', 'email')
      .populate('testId', 'testName cost')
      .sort({ completedDate: -1 });

    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================================
// 5. ELECTRONIC MEDICAL RECORDS (EMR)
// ==========================================
router.get('/emr/:patientId', async (req: AuthRequest, res: Response) => {
  try {
    // Patients can only view their own EMR
    if (req.user!.role === 'patient' && req.user!.id !== req.params.patientId) {
      return (res as any).status(403).json({ success: false, message: 'Forbidden access to EMR records' });
    }

    if (req.user!.role !== 'patient' && !hasPermission(req.user!.role as UserRole, 'view_patient_medical_history')) {
      return (res as any).status(403).json({ success: false, message: 'Forbidden access to EMR records' });
    }

    const list = await EMRRecord.find({ patientId: req.params.patientId })
      .populate('doctorId', 'email')
      .populate('departmentId', 'name')
      .sort({ recordedAt: -1 });
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/emr', checkPermission('create_consultation_notes') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, diagnoses, prescriptions, allergies, vaccinations, clinicalNotes, departmentId, encounterType, followUpDate } = req.body;
    const record = await EMRRecord.create({
      patientId,
      doctorId: req.user!.id,
      departmentId: departmentId || null,
      encounterType: encounterType || 'opd',
      diagnoses,
      prescriptions,
      allergies,
      vaccinations,
      clinicalNotes,
      followUpDate: followUpDate || null,
    });
    await logActivity(req.user!.id, 'RECORD_EMR', 'EMR', `Logged clinical diagnosis record for patient ID ${patientId}`);
    res.status(201).json({ success: true, data: record });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});


// ==========================================
// 6. INPATIENT (IPD) MANAGEMENT (Admission, Wards & Beds)
// ==========================================
router.get('/ipd/wards', checkAnyPermission('manage_bed_assignments', 'manage_ipd_wards') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Ward.find().populate('departmentId', 'name');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/ipd/wards', checkPermission('manage_ipd_wards') as any, async (req: AuthRequest, res: Response) => {
  try {
    const ward = await Ward.create(req.body);
    res.status(201).json({ success: true, data: ward });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/ipd/beds', checkAnyPermission('manage_bed_assignments', 'manage_ipd_beds') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Bed.find().populate('wardId', 'wardNumber wardType');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/ipd/beds', checkPermission('manage_ipd_beds') as any, async (req: AuthRequest, res: Response) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json({ success: true, data: bed });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/ipd/admissions', checkPermission('manage_bed_assignments') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, bedId, treatmentNotes, attendingDoctorId } = req.body;

    // Check if bed is available
    const bed = await Bed.findById(bedId);
    if (!bed || bed.status !== 'available') {
      return (res as any).status(400).json({ success: false, message: 'Bed is occupied or under maintenance' });
    }

    bed.status = 'occupied';
    await bed.save();

    const admission = await IPDAdmission.create({
      patientId,
      bedId,
      admittedBy: req.user!.id,
      attendingDoctorId: attendingDoctorId || null,
      treatmentNotes: treatmentNotes ? [treatmentNotes] : [],
      treatmentStatus: 'admitted',
    });

    await logActivity(req.user!.id, 'IPD_ADMIT', 'IPD', `Admitted patient ID ${patientId} to bed ${bed.bedNumber}`);
    res.status(201).json({ success: true, data: admission });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/ipd/admissions/:id/discharge', checkPermission('manage_bed_assignments') as any, async (req: AuthRequest, res: Response) => {
  try {
    const { dischargeSummary } = req.body;
    const admission = await IPDAdmission.findById(req.params.id);
    if (!admission || admission.status === 'discharged') {
      return (res as any).status(400).json({ success: false, message: 'Admission is invalid or already discharged' });
    }

    admission.status = 'discharged';
    admission.dischargeDate = new Date();
    admission.dischargeSummary = dischargeSummary;
    admission.treatmentStatus = 'discharged';
    await admission.save();

    // Release Bed
    const bed = await Bed.findById(admission.bedId);
    if (bed) {
      bed.status = 'available';
      await bed.save();
    }

    await logActivity(req.user!.id, 'IPD_DISCHARGE', 'IPD', `Discharged patient from admission ID ${req.params.id}`);
    res.json({ success: true, data: admission });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/ipd/admissions/:id/notes', checkAnyPermission('manage_bed_assignments', 'track_ipd_treatment') as any, async (req: AuthRequest, res: Response) => {
  try {
    const admission = await IPDAdmission.findById(req.params.id);
    if (!admission) {
      return (res as any).status(404).json({ success: false, message: 'Admission not found' });
    }

    const { note, treatmentStatus } = req.body;
    if (note) {
      admission.treatmentNotes.push(note);
    }
    if (treatmentStatus) {
      admission.treatmentStatus = treatmentStatus;
    }
    await admission.save();

    await logActivity(req.user!.id, 'UPDATE_IPD_TREATMENT', 'IPD', `Updated admission ${req.params.id}`);
    res.json({ success: true, data: admission });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/ipd/admissions', checkAnyPermission('manage_bed_assignments', 'track_ipd_treatment', 'manage_ipd_wards') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await IPDAdmission.find()
      .populate('patientId', 'email')
      .populate('bedId')
      .populate('attendingDoctorId', 'email')
      .populate('admittedBy', 'email');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================================
// 7. BILLING, INSURANCE, AMBULANCE, ASSETS
// ==========================================
router.get('/billing', async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {};
    if (req.user!.role === 'patient') {
      filter.patientId = req.user!.id;
    } else if (!hasPermission(req.user!.role as UserRole, 'manage_billing') && !hasPermission(req.user!.role as UserRole, 'manage_all_hospitals')) {
      return res.status(403).json({ success: false, message: 'Forbidden access to billing records' });
    }
    const list = await Bill.find(filter).populate('patientId', 'email');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/billing', checkPermission('manage_billing') as any, async (req: AuthRequest, res: Response) => {
  try {
    const bill = await Bill.create({ ...req.body, sourceModule: req.body.sourceModule || 'general' });
    await logActivity(req.user!.id, 'CREATE_BILL', 'Billing', `Created bill ${bill._id}`);
    res.status(201).json({ success: true, data: bill });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/insurance', async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {};
    if (req.user!.role === 'patient') {
      filter.patientId = req.user!.id;
    } else if (!hasPermission(req.user!.role as UserRole, 'manage_insurance') && !hasPermission(req.user!.role as UserRole, 'manage_all_hospitals')) {
      return res.status(403).json({ success: false, message: 'Forbidden access to insurance records' });
    }
    const list = await Insurance.find(filter).populate('patientId', 'email');
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/insurance', checkPermission('manage_insurance') as any, async (req: AuthRequest, res: Response) => {
  try {
    const ins = await Insurance.create(req.body);
    res.status(201).json({ success: true, data: ins });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/ambulance', checkAnyPermission('manage_ambulance', 'manage_departments', 'manage_staff') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Ambulance.find();
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/ambulance', checkPermission('manage_ambulance') as any, async (req: AuthRequest, res: Response) => {
  try {
    const amb = await Ambulance.create(req.body);
    res.status(201).json({ success: true, data: amb });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/assets', checkAnyPermission('manage_assets', 'manage_system_configurations', 'view_reports_dashboard') as any, async (_req: AuthRequest, res: Response) => {
  try {
    const list = await Asset.find();
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/assets', checkPermission('manage_assets') as any, async (req: AuthRequest, res: Response) => {
  try {
    const asset = await Asset.create(req.body);
    res.status(201).json({ success: true, data: asset });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});


// ==========================================
// 8. AUDIT LOGS & NOTIFICATIONS
// ==========================================
router.get('/audit-logs', checkPermission('view_audit_logs') as any, async (req: AuthRequest, res: Response) => {
  try {
    const list = await AuditLog.find().populate('userId', 'email role').sort({ timestamp: -1 });
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/notifications', async (req: AuthRequest, res: Response) => {
  try {
    const list = await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/notifications/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { read: true },
      { new: true }
    );
    res.json({ success: true, data: notification });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
