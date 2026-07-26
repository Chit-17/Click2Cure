import { Router } from 'express';
import { getAppointments, createAppointment, deleteAppointment } from '../controllers/appointment.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticateToken, getAppointments);
router.post('/', authenticateToken, authorizeRoles('patient'), createAppointment);
router.delete('/:id', authenticateToken, deleteAppointment);

export default router;
