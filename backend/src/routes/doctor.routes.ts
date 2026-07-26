import { Router } from 'express';
import { getDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor, getSpecialties } from '../controllers/doctor.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.js';

const router = Router();

router.get('/specialties', authenticateToken, getSpecialties);
router.get('/', authenticateToken, getDoctors);
router.get('/:id', authenticateToken, getDoctorById);
router.post('/', authenticateToken, authorizeRoles('superadmin', 'admin'), createDoctor);
router.put('/:id', authenticateToken, authorizeRoles('superadmin', 'admin', 'doctor'), updateDoctor);
router.delete('/:id', authenticateToken, authorizeRoles('superadmin', 'admin'), deleteDoctor);

export default router;
