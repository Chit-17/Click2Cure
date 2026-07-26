"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceAudit = void 0;
const mongoose_1 = require("mongoose");
const AttendanceAuditSchema = new mongoose_1.Schema({
    attendanceId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Attendance',
        required: true,
    },
    actionedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    action: {
        type: String,
        required: true,
    },
    details: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: false,
});
exports.AttendanceAudit = (0, mongoose_1.model)('AttendanceAudit', AttendanceAuditSchema);
exports.default = exports.AttendanceAudit;
