"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMRRecord = void 0;
const mongoose_1 = require("mongoose");
const EMRRecordSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    doctorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    departmentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        default: null,
    },
    encounterType: {
        type: String,
        enum: ['opd', 'ipd', 'emergency', 'follow_up'],
        default: 'opd',
    },
    diagnoses: [
        {
            type: String,
            trim: true,
        },
    ],
    prescriptions: [
        {
            medicineName: { type: String, required: true },
            dosage: { type: String, required: true },
            duration: { type: String, required: true },
            instructions: { type: String },
        },
    ],
    allergies: [
        {
            type: String,
            trim: true,
        },
    ],
    vaccinations: [
        {
            type: String,
            trim: true,
        },
    ],
    clinicalNotes: {
        type: String,
        trim: true,
    },
    followUpDate: {
        type: Date,
        default: null,
    },
    recordedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
exports.EMRRecord = (0, mongoose_1.model)('EMRRecord', EMRRecordSchema);
exports.default = exports.EMRRecord;
