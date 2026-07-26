"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middlewares/auth.js");
const workforce_controller_js_1 = require("../controllers/workforce.controller.js");
const router = (0, express_1.Router)();
// Apply authentication middleware globally to these endpoints
router.use(auth_js_1.authenticateToken);
// Attendance routes
router.post('/attendance/punch-in', workforce_controller_js_1.punchIn);
router.post('/attendance/punch-out', workforce_controller_js_1.punchOut);
router.get('/attendance/my-logs', workforce_controller_js_1.getMyAttendanceLogs);
// Availability status routes
router.put('/availability/status', workforce_controller_js_1.updateMyAvailabilityStatus);
router.get('/availability/live', (0, auth_js_1.authorizeRoles)('superadmin', 'admin', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'labtech'), workforce_controller_js_1.getLiveEmployeeStatus);
// Shift routes
router.get('/shifts', workforce_controller_js_1.getShifts);
router.post('/shifts', (0, auth_js_1.authorizeRoles)('superadmin'), workforce_controller_js_1.createShift);
router.post('/shifts/assign', (0, auth_js_1.authorizeRoles)('superadmin', 'admin'), workforce_controller_js_1.assignShift);
router.get('/shifts/weekly', (0, auth_js_1.authorizeRoles)('superadmin', 'admin'), workforce_controller_js_1.getWeeklyShiftAssignments);
router.get('/shifts/my-weekly', workforce_controller_js_1.getMyWeeklyShifts);
// Shift Request routes
router.post('/shifts/request', workforce_controller_js_1.requestShiftChange);
router.get('/shifts/requests', (0, auth_js_1.authorizeRoles)('superadmin', 'admin'), workforce_controller_js_1.getShiftRequests);
router.get('/shifts/my-requests', workforce_controller_js_1.getMyShiftRequests);
router.post('/shifts/requests/:id/action', (0, auth_js_1.authorizeRoles)('superadmin', 'admin'), workforce_controller_js_1.actionShiftRequest);
// Dashboard Analytics route
router.get('/analytics', (0, auth_js_1.authorizeRoles)('superadmin', 'admin'), workforce_controller_js_1.getWorkforceAnalytics);
exports.default = router;
