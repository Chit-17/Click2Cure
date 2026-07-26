"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Insurance = void 0;
const mongoose_1 = require("mongoose");
const InsuranceSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    providerName: {
        type: String,
        required: true,
        trim: true,
    },
    policyNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    coverageAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    claimedAmount: {
        type: Number,
        default: 0,
        min: 0,
    },
    status: {
        type: String,
        enum: ['active', 'expired', 'pending_approval'],
        default: 'pending_approval',
    },
}, {
    timestamps: true,
});
exports.Insurance = (0, mongoose_1.model)('Insurance', InsuranceSchema);
exports.default = exports.Insurance;
