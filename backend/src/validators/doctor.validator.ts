import { z } from 'zod';

export const doctorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  nic: z.string().min(1, 'NIC is required'),
  Tele: z.string().min(1, 'Telephone is required'),
  spec: z.number().int().positive('Specialty ID must be a positive integer'),
  password: z.string().min(3, 'Password must be at least 3 characters'),
  qualification: z.string().min(1).optional(),
  experienceYears: z.number().int().min(0).optional(),
  consultationFee: z.number().min(0).optional(),
  averageRating: z.number().min(0).max(5).optional(),
  status: z.enum(['available', 'busy', 'on_leave']).optional(),
  departmentId: z.string().min(1).optional(),
});

export const editDoctorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  nic: z.string().min(1, 'NIC is required'),
  Tele: z.string().min(1, 'Telephone is required'),
  spec: z.number().int().positive('Specialty ID must be a positive integer'),
  password: z.string().min(3, 'Password must be at least 3 characters').optional().or(z.literal('')),
  qualification: z.string().min(1).optional(),
  experienceYears: z.number().int().min(0).optional(),
  consultationFee: z.number().min(0).optional(),
  averageRating: z.number().min(0).max(5).optional(),
  status: z.enum(['available', 'busy', 'on_leave']).optional(),
  departmentId: z.string().min(1).optional(),
});
