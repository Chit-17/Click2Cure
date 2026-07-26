"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Doctor = void 0;
const mongoose_1 = require("mongoose");
const DoctorSchema = new mongoose_1.Schema({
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
    licenseNumber: {
        type: String,
        required: false,
        trim: true,
        default: null,
    },
    qualification: {
        type: String,
        trim: true,
        default: 'MBBS',
    },
    experienceYears: {
        type: Number,
        default: 5,
        min: 0,
    },
    consultationFee: {
        type: Number,
        default: 0,
        min: 0,
    },
    averageRating: {
        type: Number,
        default: 4.5,
        min: 0,
        max: 5,
    },
    status: {
        type: String,
        enum: ['available', 'busy', 'on_leave'],
        default: 'available',
    },
    specialty: {
        type: Number, // Labeled specialties in SQL, matches Specialty.id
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
exports.Doctor = (0, mongoose_1.model)('Doctor', DoctorSchema);
exports.default = exports.Doctor;
