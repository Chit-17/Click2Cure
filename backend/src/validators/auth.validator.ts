import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  fname: z.string().min(1, 'First name is required'),
  lname: z.string().min(1, 'Last name is required'),
  address: z.string().min(1, 'Address is required'),
  nic: z.string().min(1, 'NIC/Phone is required'), // In step 1
  dob: z.string().or(z.date()),
  email: z.string().email('Invalid email address'),
  tele: z.string().regex(/^0[0-9]{9}$/, 'Telephone must be 10 digits starting with 0'),
  password: z.string().min(3, 'Password must be at least 3 characters'),
});
