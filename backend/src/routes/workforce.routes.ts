import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.js';
import {
  punchIn,
  punchOut,
  getMyAttendanceLogs,
  getLiveEmployeeStatus,
  updateMyAvailabilityStatus,
  getShifts,
  createShift,
  assignShift,
  getWeeklyShiftAssignments,
  getMyWeeklyShifts,
  requestShiftChange,
  getShiftRequests,
  getMyShiftRequests,
  actionShiftRequest,
  getWorkforceAnalytics,
} from '../controllers/workforce.controller.js';

const router = Router();

// Apply authentication middleware globally to these endpoints
router.use(authenticateToken as any);

// Attendance routes
router.post('/attendance/punch-in', punchIn);
router.post('/attendance/punch-out', punchOut);
router.get('/attendance/my-logs', getMyAttendanceLogs);

// Availability status routes
router.put('/availability/status', updateMyAvailabilityStatus);
router.get('/availability/live', authorizeRoles('superadmin', 'admin', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'labtech') as any, getLiveEmployeeStatus);

// Shift routes
router.get('/shifts', getShifts);
router.post('/shifts', authorizeRoles('superadmin') as any, createShift);
router.post('/shifts/assign', authorizeRoles('superadmin', 'admin') as any, assignShift);
router.get('/shifts/weekly', authorizeRoles('superadmin', 'admin') as any, getWeeklyShiftAssignments);
router.get('/shifts/my-weekly', getMyWeeklyShifts);

// Shift Request routes
router.post('/shifts/request', requestShiftChange);
router.get('/shifts/requests', authorizeRoles('superadmin', 'admin') as any, getShiftRequests);
router.get('/shifts/my-requests', getMyShiftRequests);
router.post('/shifts/requests/:id/action', authorizeRoles('superadmin', 'admin') as any, actionShiftRequest);

// Dashboard Analytics route
router.get('/analytics', authorizeRoles('superadmin', 'admin') as any, getWorkforceAnalytics);

export default router;
