"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Attendance = void 0;
const mongoose_1 = require("mongoose");
const AttendanceSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: Date, // Date of the attendance record (without time details)
        required: true,
    },
    shiftId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Shift',
        default: null,
    },
    punchIn: {
        type: Date,
        required: true,
    },
    punchOut: {
        type: Date,
        default: null,
    },
    status: {
        type: String,
        enum: ['online', 'offline', 'on_break', 'on_leave', 'shift_completed', 'left_early'],
        default: 'online',
    },
    ipAddress: {
        type: String,
        default: '',
    },
    deviceInfo: {
        type: String,
        default: '',
    },
    totalWorkingHours: {
        type: Number,
        default: 0,
    },
    overtimeHours: {
        type: Number,
        default: 0,
    },
    leftEarly: {
        type: Boolean,
        default: false,
    },
    leftEarlyReason: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});
// One attendance record per employee per day
AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
exports.Attendance = (0, mongoose_1.model)('Attendance', AttendanceSchema);
exports.default = exports.Attendance;
