"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IPDAdmission = void 0;
const mongoose_1 = require("mongoose");
const IPDAdmissionSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    bedId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Bed',
        required: true,
    },
    admittedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    attendingDoctorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    admissionDate: {
        type: Date,
        default: Date.now,
    },
    dischargeDate: {
        type: Date,
        default: null,
    },
    dischargeSummary: {
        type: String,
        trim: true,
    },
    status: {
        type: String,
        enum: ['admitted', 'discharged'],
        default: 'admitted',
    },
    treatmentNotes: [
        {
            type: String,
            trim: true,
        },
    ],
    treatmentStatus: {
        type: String,
        enum: ['admitted', 'under_treatment', 'ready_for_discharge', 'discharged'],
        default: 'admitted',
    },
}, {
    timestamps: true,
});
exports.IPDAdmission = (0, mongoose_1.model)('IPDAdmission', IPDAdmissionSchema);
exports.default = exports.IPDAdmission;
