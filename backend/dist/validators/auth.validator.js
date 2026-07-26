"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.registerSchema = zod_1.z.object({
    fname: zod_1.z.string().min(1, 'First name is required'),
    lname: zod_1.z.string().min(1, 'Last name is required'),
    address: zod_1.z.string().min(1, 'Address is required'),
    nic: zod_1.z.string().min(1, 'NIC/Phone is required'), // In step 1
    dob: zod_1.z.string().or(zod_1.z.date()),
    email: zod_1.z.string().email('Invalid email address'),
    tele: zod_1.z.string().regex(/^0[0-9]{9}$/, 'Telephone must be 10 digits starting with 0'),
    password: zod_1.z.string().min(3, 'Password must be at least 3 characters'),
});
