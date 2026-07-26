"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWorkforceAnalytics = exports.actionShiftRequest = exports.getMyShiftRequests = exports.getShiftRequests = exports.requestShiftChange = exports.getMyWeeklyShifts = exports.getWeeklyShiftAssignments = exports.assignShift = exports.createShift = exports.getShifts = exports.updateMyAvailabilityStatus = exports.getLiveEmployeeStatus = exports.getMyAttendanceLogs = exports.punchOut = exports.punchIn = void 0;
const mongoose_1 = require("mongoose");
const Doctor_js_1 = require("../models/Doctor.js");
const Staff_js_1 = require("../models/Staff.js");
const Shift_js_1 = require("../models/Shift.js");
const ShiftAssignment_js_1 = require("../models/ShiftAssignment.js");
const ShiftRequest_js_1 = require("../models/ShiftRequest.js");
const Attendance_js_1 = require("../models/Attendance.js");
const EmployeeStatus_js_1 = require("../models/EmployeeStatus.js");
const AvailabilityLog_js_1 = require("../models/AvailabilityLog.js");
const Notification_js_1 = require("../models/Notification.js");
const Department_js_1 = require("../models/Department.js");
const AuditLog_js_1 = require("../models/AuditLog.js");
const Bill_js_1 = require("../models/Bill.js");
const Appointment_js_1 = require("../models/Appointment.js");
const Schedule_js_1 = require("../models/Schedule.js");
const rbac_js_1 = require("../utils/rbac.js");
const websocket_js_1 = require("../utils/websocket.js");
// Helper to send a notification (saves to DB and pushes via WS if online)
const sendNotification = async (userId, message, type = 'general') => {
    try {
        const notif = await Notification_js_1.Notification.create({ userId, message, type });
        (0, websocket_js_1.sendToUser)(userId.toString(), 'NOTIFICATION', notif);
    }
    catch (error) {
        console.error('Error sending notification:', error);
    }
};
// Helper to check if punch out is before shift ends
const checkIsLeftEarly = (punchInTime, punchOutTime, shift) => {
    if (!shift)
        return { isEarly: false, timeDiffMin: 0 };
    const [endH, endM] = shift.endTime.split(':').map(Number);
    const [startH, startM] = shift.startTime.split(':').map(Number);
    const punchInDateStr = punchInTime.toDateString();
    const actualShiftStart = new Date(punchInDateStr);
    actualShiftStart.setHours(startH, startM, 0, 0);
    const actualShiftEnd = new Date(punchInDateStr);
    actualShiftEnd.setHours(endH, endM, 0, 0);
    if (endH < startH) {
        // Overnight shift ends on the next calendar day
        actualShiftEnd.setDate(actualShiftEnd.getDate() + 1);
    }
    const isEarly = punchOutTime < actualShiftEnd;
    const diff = (actualShiftEnd.getTime() - punchOutTime.getTime()) / (1000 * 60);
    return { isEarly, timeDiffMin: isEarly ? diff : 0 };
};
// ==========================================
// 1. ATTENDANCE (ONE IN / ONE OUT)
// ==========================================
const punchIn = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const userId = req.user.id;
        const ipAddress = req.ip || '127.0.0.1';
        const deviceInfo = req.headers['user-agent'] || 'Unknown Device';
        // Find active shift assignment for today
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        // Look for shift assignment
        const assignment = await ShiftAssignment_js_1.ShiftAssignment.findOne({
            userId,
            date: { $gte: startOfToday, $lte: endOfToday },
            status: 'active'
        }).populate('shiftId');
        const shiftId = assignment ? assignment.shiftId._id : null;
        const shift = assignment ? assignment.shiftId : null;
        // Check if already punched in today (and not punched out)
        const existing = await Attendance_js_1.Attendance.findOne({
            userId,
            date: { $gte: startOfToday, $lte: endOfToday }
        });
        if (existing) {
            if (existing.punchOut === null) {
                res.status(400).json({ success: false, message: 'You have already punched in and are currently online.' });
                return;
            }
            else {
                res.status(400).json({ success: false, message: 'You have already completed your shift today.' });
                return;
            }
        }
        // Create attendance record
        const attendance = new Attendance_js_1.Attendance({
            userId,
            date: startOfToday,
            shiftId,
            punchIn: new Date(),
            status: 'online',
            ipAddress,
            deviceInfo,
        });
        await attendance.save();
        // Update Live Status
        await EmployeeStatus_js_1.EmployeeStatus.findOneAndUpdate({ userId }, { status: 'online', lastUpdatedAt: new Date() }, { upsert: true, new: true });
        // Log Availability Transition
        await AvailabilityLog_js_1.AvailabilityLog.create({
            userId,
            status: 'online',
            timestamp: new Date()
        });
        // Resolve employee details to broadcast
        let employeeName = 'Employee';
        let employeeRole = req.user.role;
        let departmentId = null;
        if (req.user.role === 'doctor') {
            const doc = await Doctor_js_1.Doctor.findOne({ userId });
            if (doc) {
                employeeName = doc.name;
                departmentId = doc.departmentId;
            }
        }
        else {
            const st = await Staff_js_1.Staff.findOne({ userId });
            if (st) {
                employeeName = st.name;
                departmentId = st.departmentId;
            }
        }
        (0, websocket_js_1.broadcastStatusUpdate)(userId, employeeName, employeeRole, departmentId, 'online');
        await (0, rbac_js_1.logActivity)(userId, 'PUNCH_IN', 'Attendance', `${employeeName} clocked in`);
        res.status(201).json({ success: true, data: attendance });
    }
    catch (error) {
        next(error);
    }
};
exports.punchIn = punchIn;
const punchOut = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const userId = req.user.id;
        const { reason = '' } = req.body;
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        const attendance = await Attendance_js_1.Attendance.findOne({
            userId,
            date: { $gte: startOfToday, $lte: endOfToday },
            punchOut: null
        }).populate('shiftId');
        if (!attendance) {
            res.status(404).json({ success: false, message: 'No active punch-in found for today.' });
            return;
        }
        const punchOutTime = new Date();
        const punchInTime = attendance.punchIn;
        // Check if leaving early
        let leftEarly = false;
        let leftEarlyReason = '';
        if (attendance.shiftId) {
            const earlyCheck = checkIsLeftEarly(punchInTime, punchOutTime, attendance.shiftId);
            if (earlyCheck.isEarly) {
                if (!reason.trim()) {
                    res.status(400).json({
                        success: false,
                        message: 'You are punching out before the shift end time. Please submit an early leave reason.'
                    });
                    return;
                }
                leftEarly = true;
                leftEarlyReason = reason;
            }
        }
        // Calculations
        const workingHrs = (punchOutTime.getTime() - punchInTime.getTime()) / (1000 * 60 * 60);
        const overtime = workingHrs > 8 ? workingHrs - 8 : 0;
        attendance.punchOut = punchOutTime;
        attendance.totalWorkingHours = Math.round(workingHrs * 100) / 100;
        attendance.overtimeHours = Math.round(overtime * 100) / 100;
        attendance.leftEarly = leftEarly;
        attendance.leftEarlyReason = leftEarlyReason;
        attendance.status = leftEarly ? 'left_early' : 'shift_completed';
        await attendance.save();
        // Update Live Status to offline
        await EmployeeStatus_js_1.EmployeeStatus.findOneAndUpdate({ userId }, { status: 'offline', lastUpdatedAt: new Date() }, { upsert: true, new: true });
        // Log Availability Transition
        await AvailabilityLog_js_1.AvailabilityLog.create({
            userId,
            status: 'offline',
            timestamp: new Date()
        });
        // Resolve employee details
        let employeeName = 'Employee';
        let employeeRole = req.user.role;
        let departmentId = null;
        if (req.user.role === 'doctor') {
            const doc = await Doctor_js_1.Doctor.findOne({ userId });
            if (doc) {
                employeeName = doc.name;
                departmentId = doc.departmentId;
            }
        }
        else {
            const st = await Staff_js_1.Staff.findOne({ userId });
            if (st) {
                employeeName = st.name;
                departmentId = st.departmentId;
            }
        }
        (0, websocket_js_1.broadcastStatusUpdate)(userId, employeeName, employeeRole, departmentId, 'offline');
        await (0, rbac_js_1.logActivity)(userId, 'PUNCH_OUT', 'Attendance', `${employeeName} clocked out. Working hours: ${attendance.totalWorkingHours}`);
        // Notify Admin / Super Admin of early leave
        if (leftEarly) {
            // Find admins of the department
            const admins = await Staff_js_1.Staff.find({ role: 'admin', departmentId });
            const message = `ALERT: ${employeeName} left early. Reason: "${leftEarlyReason}"`;
            // Notify department admins
            for (const admin of admins) {
                await sendNotification(admin.userId, message, 'alert');
            }
            // Notify super admins globally
            const superAdmins = await Staff_js_1.Staff.find({ role: 'superadmin' });
            for (const sa of superAdmins) {
                await sendNotification(sa.userId, message, 'alert');
            }
        }
        res.status(200).json({ success: true, data: attendance });
    }
    catch (error) {
        next(error);
    }
};
exports.punchOut = punchOut;
const getMyAttendanceLogs = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const list = await Attendance_js_1.Attendance.find({ userId: req.user.id })
            .populate('shiftId')
            .sort({ date: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyAttendanceLogs = getMyAttendanceLogs;
// ==========================================
// 2. LIVE STATUS TRACKING
// ==========================================
const getLiveEmployeeStatus = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { role } = req.user;
        let targetDeptId = null;
        if (role === 'admin') {
            const st = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (st) {
                targetDeptId = st.departmentId;
            }
        }
        // Fetch doctors and staff
        const doctorFilter = {};
        const staffFilter = {};
        if (role === 'admin' && targetDeptId) {
            doctorFilter.departmentId = targetDeptId;
            staffFilter.departmentId = targetDeptId;
        }
        const doctors = await Doctor_js_1.Doctor.find(doctorFilter).populate('userId', 'email role');
        const staffList = await Staff_js_1.Staff.find(staffFilter).populate('userId', 'email role');
        // Retrieve statuses
        const statuses = await EmployeeStatus_js_1.EmployeeStatus.find({});
        const statusMap = new Map();
        statuses.forEach((s) => statusMap.set(s.userId.toString(), s.status));
        // Combine profiles
        const employees = [];
        doctors.forEach((d) => {
            if (d.userId) {
                employees.push({
                    userId: d.userId._id,
                    profileId: d._id,
                    name: d.name,
                    role: 'doctor',
                    email: d.userId.email,
                    departmentId: d.departmentId,
                    status: statusMap.get(d.userId._id.toString()) || 'offline',
                });
            }
        });
        staffList.forEach((s) => {
            if (s.userId) {
                employees.push({
                    userId: s.userId._id,
                    profileId: s._id,
                    name: s.name,
                    role: s.role,
                    email: s.userId.email,
                    departmentId: s.departmentId,
                    status: statusMap.get(s.userId._id.toString()) || 'offline',
                });
            }
        });
        res.json({ success: true, data: employees });
    }
    catch (error) {
        next(error);
    }
};
exports.getLiveEmployeeStatus = getLiveEmployeeStatus;
const updateMyAvailabilityStatus = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { status } = req.body;
        const allowed = ['online', 'offline', 'busy', 'in_consultation', 'in_surgery', 'on_break', 'shift_ended', 'on_leave'];
        if (!allowed.includes(status)) {
            res.status(400).json({ success: false, message: 'Invalid status value.' });
            return;
        }
        const updated = await EmployeeStatus_js_1.EmployeeStatus.findOneAndUpdate({ userId: req.user.id }, { status, lastUpdatedAt: new Date() }, { upsert: true, new: true });
        await AvailabilityLog_js_1.AvailabilityLog.create({
            userId: req.user.id,
            status,
            timestamp: new Date()
        });
        // Resolve employee details
        let employeeName = 'Employee';
        let employeeRole = req.user.role;
        let departmentId = null;
        if (req.user.role === 'doctor') {
            const doc = await Doctor_js_1.Doctor.findOne({ userId: req.user.id });
            if (doc) {
                employeeName = doc.name;
                departmentId = doc.departmentId;
            }
        }
        else {
            const st = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (st) {
                employeeName = st.name;
                departmentId = st.departmentId;
            }
        }
        (0, websocket_js_1.broadcastStatusUpdate)(req.user.id, employeeName, employeeRole, departmentId, status);
        res.json({ success: true, data: updated });
    }
    catch (error) {
        next(error);
    }
};
exports.updateMyAvailabilityStatus = updateMyAvailabilityStatus;
// ==========================================
// 3. SHIFT ALLOCATION & MANAGEMENT
// ==========================================
const getShifts = async (req, res, next) => {
    try {
        const list = await Shift_js_1.Shift.find({}).populate('departmentId', 'name');
        res.json({ success: true, data: list });
    }
    catch (error) {
        next(error);
    }
};
exports.getShifts = getShifts;
const createShift = async (req, res, next) => {
    try {
        const { name, startTime, endTime, departmentId } = req.body;
        const shift = await Shift_js_1.Shift.create({ name, startTime, endTime, departmentId: departmentId || null });
        res.status(201).json({ success: true, data: shift });
    }
    catch (error) {
        next(error);
    }
};
exports.createShift = createShift;
const assignShift = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { userId, shiftId, date } = req.body; // date in YYYY-MM-DD
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        // Validate admin's scope
        if (req.user.role === 'admin') {
            const adminProfile = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            const employeeProfile = await Staff_js_1.Staff.findOne({ userId }).populate('departmentId')
                || await Doctor_js_1.Doctor.findOne({ userId }).populate('departmentId');
            if (!adminProfile || !employeeProfile || adminProfile.departmentId?.toString() !== employeeProfile.departmentId?._id.toString()) {
                res.status(403).json({ success: false, message: 'Forbidden. You can only assign shifts to employees in your department.' });
                return;
            }
        }
        // Upsert assignment
        const assignment = await ShiftAssignment_js_1.ShiftAssignment.findOneAndUpdate({ userId, date: targetDate }, { shiftId, status: 'active' }, { upsert: true, new: true }).populate('shiftId');
        const shiftData = await Shift_js_1.Shift.findById(shiftId);
        // Notify employee
        await sendNotification(userId, `New Shift Assignment: You are scheduled for "${shiftData?.name}" (${shiftData?.startTime} - ${shiftData?.endTime}) on ${new Date(date).toLocaleDateString()}`, 'general');
        res.json({ success: true, data: assignment });
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ success: false, message: 'A shift assignment already exists for this employee on this date.' });
        }
        else {
            next(error);
        }
    }
};
exports.assignShift = assignShift;
const getWeeklyShiftAssignments = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { startDate, endDate } = req.query;
        const start = new Date(String(startDate));
        start.setHours(0, 0, 0, 0);
        const end = new Date(String(endDate));
        end.setHours(23, 59, 59, 999);
        const { role } = req.user;
        let targetDeptId = null;
        if (role === 'admin') {
            const adminProfile = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (adminProfile) {
                targetDeptId = adminProfile.departmentId;
            }
        }
        // Query shift assignments
        const assignments = await ShiftAssignment_js_1.ShiftAssignment.find({
            date: { $gte: start, $lte: end },
            status: 'active'
        }).populate('shiftId').populate('userId', 'email role');
        // Retrieve staff & doctor profile maps to enrich data with names & departments
        const doctors = await Doctor_js_1.Doctor.find({});
        const staff = await Staff_js_1.Staff.find({});
        const profileMap = new Map();
        doctors.forEach((d) => {
            profileMap.set(d.userId.toString(), {
                name: d.name,
                departmentId: d.departmentId,
                departmentName: 'Doctors' // or fetch dept details
            });
        });
        staff.forEach((s) => {
            profileMap.set(s.userId.toString(), {
                name: s.name,
                departmentId: s.departmentId,
                departmentName: 'Staff'
            });
        });
        const enriched = assignments.map((a) => {
            const p = profileMap.get(a.userId?._id?.toString() || '');
            return {
                ...a.toObject(),
                employeeName: p ? p.name : 'Unknown',
                departmentId: p ? p.departmentId : null,
            };
        });
        // Filter by department if Admin
        const filtered = enriched.filter((a) => {
            if (role === 'admin' && targetDeptId) {
                return a.departmentId?.toString() === targetDeptId.toString();
            }
            return true;
        });
        res.json({ success: true, data: filtered });
    }
    catch (error) {
        next(error);
    }
};
exports.getWeeklyShiftAssignments = getWeeklyShiftAssignments;
const getMyWeeklyShifts = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { startDate, endDate } = req.query;
        const start = new Date(String(startDate));
        start.setHours(0, 0, 0, 0);
        const end = new Date(String(endDate));
        end.setHours(23, 59, 59, 999);
        const list = await ShiftAssignment_js_1.ShiftAssignment.find({
            userId: req.user.id,
            date: { $gte: start, $lte: end },
            status: 'active'
        }).populate('shiftId');
        res.json({ success: true, data: list });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyWeeklyShifts = getMyWeeklyShifts;
// ==========================================
// 4. SHIFT CHANGE / SWAP REQUESTS
// ==========================================
const requestShiftChange = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { currentShiftId, requestedShiftId, requestedDate, swapUserId = null, reason } = req.body;
        const reqDate = new Date(requestedDate);
        reqDate.setHours(0, 0, 0, 0);
        const request = new ShiftRequest_js_1.ShiftRequest({
            userId: req.user.id,
            currentShiftId: currentShiftId || null,
            requestedShiftId,
            requestedDate: reqDate,
            swapUserId: swapUserId || null,
            reason,
            status: 'pending'
        });
        await request.save();
        // Notify department admin
        let deptId = null;
        let employeeName = 'Employee';
        if (req.user.role === 'doctor') {
            const doc = await Doctor_js_1.Doctor.findOne({ userId: req.user.id });
            if (doc) {
                employeeName = doc.name;
                deptId = doc.departmentId;
            }
        }
        else {
            const st = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (st) {
                employeeName = st.name;
                deptId = st.departmentId;
            }
        }
        if (deptId) {
            const admins = await Staff_js_1.Staff.find({ role: 'admin', departmentId: deptId });
            const message = `${employeeName} requested a shift change for ${new Date(requestedDate).toLocaleDateString()}`;
            for (const admin of admins) {
                await sendNotification(admin.userId, message, 'general');
            }
        }
        res.status(201).json({ success: true, data: request });
    }
    catch (error) {
        next(error);
    }
};
exports.requestShiftChange = requestShiftChange;
const getShiftRequests = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { role } = req.user;
        let targetDeptId = null;
        if (role === 'admin') {
            const st = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (st)
                targetDeptId = st.departmentId;
        }
        // Resolve employee profiles map
        const doctors = await Doctor_js_1.Doctor.find({});
        const staff = await Staff_js_1.Staff.find({});
        const profileMap = new Map();
        doctors.forEach((d) => profileMap.set(d.userId.toString(), { name: d.name, departmentId: d.departmentId }));
        staff.forEach((s) => profileMap.set(s.userId.toString(), { name: s.name, departmentId: s.departmentId }));
        const requests = await ShiftRequest_js_1.ShiftRequest.find({})
            .populate('currentShiftId')
            .populate('requestedShiftId')
            .populate('userId', 'email role')
            .populate('swapUserId', 'email')
            .sort({ createdAt: -1 });
        const enriched = requests.map((r) => {
            const p = profileMap.get(r.userId?._id?.toString() || '');
            const sp = r.swapUserId ? profileMap.get(r.swapUserId?._id?.toString() || '') : null;
            return {
                ...r.toObject(),
                employeeName: p ? p.name : 'Unknown',
                departmentId: p ? p.departmentId : null,
                swapEmployeeName: sp ? sp.name : null,
            };
        });
        const filtered = enriched.filter((r) => {
            if (role === 'admin' && targetDeptId) {
                return r.departmentId?.toString() === targetDeptId.toString();
            }
            return true;
        });
        res.json({ success: true, data: filtered });
    }
    catch (error) {
        next(error);
    }
};
exports.getShiftRequests = getShiftRequests;
const getMyShiftRequests = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const list = await ShiftRequest_js_1.ShiftRequest.find({ userId: req.user.id })
            .populate('currentShiftId')
            .populate('requestedShiftId')
            .populate('swapUserId', 'email')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: list });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyShiftRequests = getMyShiftRequests;
const actionShiftRequest = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { id } = req.params;
        const { status, responseMessage } = req.body; // status: 'approved' or 'rejected'
        const request = await ShiftRequest_js_1.ShiftRequest.findById(id);
        if (!request) {
            res.status(404).json({ success: false, message: 'Shift request not found.' });
            return;
        }
        if (request.status !== 'pending') {
            res.status(400).json({ success: false, message: 'Shift request has already been actioned.' });
            return;
        }
        // Scoped check for admin
        if (req.user.role === 'admin') {
            const adminProfile = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            const employeeProfile = await Staff_js_1.Staff.findOne({ userId: request.userId })
                || await Doctor_js_1.Doctor.findOne({ userId: request.userId });
            if (!adminProfile || !employeeProfile || adminProfile.departmentId?.toString() !== employeeProfile.departmentId?.toString()) {
                res.status(403).json({ success: false, message: 'Forbidden. Scoped to your department only.' });
                return;
            }
        }
        request.status = status;
        request.responseMessage = responseMessage;
        request.actionedBy = new mongoose_1.Types.ObjectId(req.user.id);
        request.actionedAt = new Date();
        await request.save();
        // If approved, automatically update shift assignments
        if (status === 'approved') {
            // 1. Update/insert requester's shift assignment
            await ShiftAssignment_js_1.ShiftAssignment.findOneAndUpdate({ userId: request.userId, date: request.requestedDate }, { shiftId: request.requestedShiftId, status: 'active' }, { upsert: true, new: true });
            // 2. If it's a swap request with another employee
            if (request.swapUserId && request.currentShiftId) {
                await ShiftAssignment_js_1.ShiftAssignment.findOneAndUpdate({ userId: request.swapUserId, date: request.requestedDate }, { shiftId: request.currentShiftId, status: 'active' }, { upsert: true, new: true });
                await sendNotification(request.swapUserId, `Shift Swap Approved: Your shift for ${new Date(request.requestedDate).toLocaleDateString()} was swapped. New shift: ${request.currentShiftId}`, 'general');
            }
        }
        // Notify employee of result
        await sendNotification(request.userId, `Shift Request Status Update: Your request for ${new Date(request.requestedDate).toLocaleDateString()} has been ${status}. ${responseMessage ? `Admin message: "${responseMessage}"` : ''}`, status === 'approved' ? 'general' : 'alert');
        await (0, rbac_js_1.logActivity)(req.user.id, 'ACTION_SHIFT_REQUEST', 'Workforce', `Actioned shift request ${id} to ${status}`);
        res.json({ success: true, data: request });
    }
    catch (error) {
        next(error);
    }
};
exports.actionShiftRequest = actionShiftRequest;
// ==========================================
// 5. DEPARTMENT-SCOPED & GLOBAL DASHBOARD METRICS
// ==========================================
const getWorkforceAnalytics = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { role } = req.user;
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        if (role === 'superadmin') {
            // 1. Global statistics
            const totalDoctors = await Doctor_js_1.Doctor.countDocuments({});
            const totalStaff = await Staff_js_1.Staff.countDocuments({});
            const departments = await Department_js_1.Department.find({});
            // Live statuses
            const activeStatuses = await EmployeeStatus_js_1.EmployeeStatus.find({});
            const onlineCount = activeStatuses.filter((s) => s.status === 'online').length;
            const breakCount = activeStatuses.filter((s) => s.status === 'on_break').length;
            const offlineCount = activeStatuses.filter((s) => s.status === 'offline').length;
            const busyCount = activeStatuses.filter((s) => ['busy', 'in_consultation', 'in_surgery'].includes(s.status)).length;
            // Attendance logs for today
            const todayAttendance = await Attendance_js_1.Attendance.find({ date: { $gte: startOfToday, $lte: endOfToday } })
                .populate('userId', 'email role')
                .populate('shiftId');
            // Audit logs (last 20)
            const auditLogs = await AuditLog_js_1.AuditLog.find({})
                .populate('userId', 'email role')
                .sort({ timestamp: -1 })
                .limit(20);
            // Financials Overview (billing total summary)
            const bills = await Bill_js_1.Bill.find({});
            const billingTotal = bills.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
            res.json({
                success: true,
                data: {
                    scope: 'global',
                    totalDoctors,
                    totalStaff,
                    departmentsCount: departments.length,
                    billingTotal,
                    employeePresence: {
                        online: onlineCount,
                        break: breakCount,
                        busy: busyCount,
                        offline: offlineCount,
                    },
                    todayAttendance,
                    auditLogs,
                }
            });
            return;
        }
        if (role === 'admin') {
            // 2. Department-scoped statistics
            const adminProfile = await Staff_js_1.Staff.findOne({ userId: req.user.id });
            if (!adminProfile || !adminProfile.departmentId) {
                res.status(400).json({ success: false, message: 'Admin profile or assigned department not found.' });
                return;
            }
            const deptId = adminProfile.departmentId;
            const deptDetails = await Department_js_1.Department.findById(deptId);
            const deptDoctors = await Doctor_js_1.Doctor.find({ departmentId: deptId });
            const deptStaff = await Staff_js_1.Staff.find({ departmentId: deptId });
            const deptDoctorUserIds = deptDoctors.map((d) => d.userId);
            const deptStaffUserIds = deptStaff.map((s) => s.userId);
            const allDeptUserIds = [...deptDoctorUserIds, ...deptStaffUserIds];
            // Live statuses
            const activeStatuses = await EmployeeStatus_js_1.EmployeeStatus.find({ userId: { $in: allDeptUserIds } });
            const onlineCount = activeStatuses.filter((s) => s.status === 'online').length;
            const breakCount = activeStatuses.filter((s) => s.status === 'on_break').length;
            const busyCount = activeStatuses.filter((s) => ['busy', 'in_consultation', 'in_surgery'].includes(s.status)).length;
            const offlineCount = allDeptUserIds.length - (onlineCount + breakCount + busyCount);
            // Department Attendance for today
            const todayAttendance = await Attendance_js_1.Attendance.find({
                userId: { $in: allDeptUserIds },
                date: { $gte: startOfToday, $lte: endOfToday }
            }).populate('userId', 'email role').populate('shiftId');
            // Department upcoming appointments (next 7 days)
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            const doctorProfileIds = deptDoctors.map((d) => d._id);
            const schedules = await Schedule_js_1.Schedule.find({ doctorId: { $in: doctorProfileIds } });
            const scheduleIds = schedules.map((s) => s._id);
            const appointments = await Appointment_js_1.Appointment.find({
                scheduleId: { $in: scheduleIds },
                appodate: { $gte: startOfToday, $lte: nextWeek }
            }).populate('patientId').populate('scheduleId');
            // Shift requests pending for department
            const shiftRequests = await ShiftRequest_js_1.ShiftRequest.find({
                userId: { $in: allDeptUserIds },
                status: 'pending'
            }).populate('currentShiftId').populate('requestedShiftId').populate('userId', 'email role');
            res.json({
                success: true,
                data: {
                    scope: 'department',
                    departmentName: deptDetails ? deptDetails.name : 'Unknown Department',
                    doctorsCount: deptDoctors.length,
                    staffCount: deptStaff.length,
                    employeePresence: {
                        online: onlineCount,
                        break: breakCount,
                        busy: busyCount,
                        offline: Math.max(0, offlineCount),
                    },
                    todayAttendance,
                    appointments,
                    shiftRequests,
                }
            });
            return;
        }
        res.status(403).json({ success: false, message: 'Forbidden. Access restricted to Admin or Super Admin.' });
    }
    catch (error) {
        next(error);
    }
};
exports.getWorkforceAnalytics = getWorkforceAnalytics;
