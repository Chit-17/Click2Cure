"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftAssignment = void 0;
const mongoose_1 = require("mongoose");
const ShiftAssignmentSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    shiftId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Shift',
        required: true,
    },
    date: {
        type: Date, // Date of shift allocation (without time details, e.g. YYYY-MM-DD)
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active',
    },
}, {
    timestamps: true,
});
// Compound index to prevent duplicate active shift assignments for same user on same day
ShiftAssignmentSchema.index({ userId: 1, date: 1 }, { unique: true });
exports.ShiftAssignment = (0, mongoose_1.model)('ShiftAssignment', ShiftAssignmentSchema);
exports.default = exports.ShiftAssignment;
