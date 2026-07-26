"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLog = void 0;
const mongoose_1 = require("mongoose");
const AuditLogSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    action: {
        type: String,
        required: true,
        trim: true,
    },
    module: {
        type: String,
        required: true,
        trim: true,
    },
    details: {
        type: String,
        trim: true,
    },
    ipAddress: {
        type: String,
        trim: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: false, // only timestamp field needed
});
exports.AuditLog = (0, mongoose_1.model)('AuditLog', AuditLogSchema);
exports.default = exports.AuditLog;
