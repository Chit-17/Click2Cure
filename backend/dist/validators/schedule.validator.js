"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleSchema = void 0;
const zod_1 = require("zod");
exports.scheduleSchema = zod_1.z.object({
    docid: zod_1.z.string().min(1, 'Doctor ID is required'),
    title: zod_1.z.string().min(1, 'Session title is required'),
    date: zod_1.z.string().min(1, 'Date is required'),
    time: zod_1.z.string().min(1, 'Time is required'),
    nop: zod_1.z.number().int().positive('Number of patients must be a positive integer'),
});
