"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabRequest = void 0;
const mongoose_1 = require("mongoose");
const LabRequestSchema = new mongoose_1.Schema({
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
    testId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'LabTest',
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'sample_collected', 'processing', 'completed', 'cancelled'],
        default: 'pending',
    },
    sampleDetails: {
        type: String,
        trim: true,
    },
    sampleCollectedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    sampleCollectedAt: {
        type: Date,
        default: null,
    },
    resultText: {
        type: String,
        trim: true,
    },
    reportFileUrl: {
        type: String,
        trim: true,
    },
    technicianId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    requestedDate: {
        type: Date,
        default: Date.now,
    },
    completedDate: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});
exports.LabRequest = (0, mongoose_1.model)('LabRequest', LabRequestSchema);
exports.default = exports.LabRequest;
