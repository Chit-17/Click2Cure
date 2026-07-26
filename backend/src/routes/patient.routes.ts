import { Router } from 'express';
import { getPatients, getPatientById } from '../controllers/patient.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticateToken, authorizeRoles('superadmin', 'admin', 'doctor'), getPatients);
router.get('/:id', authenticateToken, authorizeRoles('superadmin', 'admin', 'doctor'), getPatientById);

export default router;
