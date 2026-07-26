"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Staff = void 0;
const mongoose_1 = require("mongoose");
const StaffSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    nic: {
        type: String,
        required: true,
        trim: true,
    },
    tel: {
        type: String,
        required: true,
        trim: true,
    },
    role: {
        type: String,
        enum: ['superadmin', 'admin', 'nurse', 'receptionist', 'pharmacist', 'labtech'],
        required: true,
    },
    departmentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        default: null,
    },
}, {
    timestamps: true,
});
exports.Staff = (0, mongoose_1.model)('Staff', StaffSchema);
exports.default = exports.Staff;
