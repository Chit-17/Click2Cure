"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.editDoctorSchema = exports.doctorSchema = void 0;
const zod_1 = require("zod");
exports.doctorSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    nic: zod_1.z.string().min(1, 'NIC is required'),
    Tele: zod_1.z.string().min(1, 'Telephone is required'),
    spec: zod_1.z.number().int().positive('Specialty ID must be a positive integer'),
    password: zod_1.z.string().min(3, 'Password must be at least 3 characters'),
    qualification: zod_1.z.string().min(1).optional(),
    experienceYears: zod_1.z.number().int().min(0).optional(),
    consultationFee: zod_1.z.number().min(0).optional(),
    averageRating: zod_1.z.number().min(0).max(5).optional(),
    status: zod_1.z.enum(['available', 'busy', 'on_leave']).optional(),
    departmentId: zod_1.z.string().min(1).optional(),
});
exports.editDoctorSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    email: zod_1.z.string().email('Invalid email address'),
    nic: zod_1.z.string().min(1, 'NIC is required'),
    Tele: zod_1.z.string().min(1, 'Telephone is required'),
    spec: zod_1.z.number().int().positive('Specialty ID must be a positive integer'),
    password: zod_1.z.string().min(3, 'Password must be at least 3 characters').optional().or(zod_1.z.literal('')),
    qualification: zod_1.z.string().min(1).optional(),
    experienceYears: zod_1.z.number().int().min(0).optional(),
    consultationFee: zod_1.z.number().min(0).optional(),
    averageRating: zod_1.z.number().min(0).max(5).optional(),
    status: zod_1.z.enum(['available', 'busy', 'on_leave']).optional(),
    departmentId: zod_1.z.string().min(1).optional(),
});
