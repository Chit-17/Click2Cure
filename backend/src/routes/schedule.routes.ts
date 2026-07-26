import { Router } from 'express';
import { getSchedules, getScheduleById, createSchedule, deleteSchedule } from '../controllers/schedule.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticateToken, getSchedules);
router.get('/:id', authenticateToken, getScheduleById);
router.post('/', authenticateToken, authorizeRoles('superadmin', 'admin') as any, createSchedule);
router.delete('/:id', authenticateToken, authorizeRoles('superadmin', 'admin') as any, deleteSchedule);

export default router;
