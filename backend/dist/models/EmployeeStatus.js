"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeeStatus = void 0;
const mongoose_1 = require("mongoose");
const EmployeeStatusSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
    },
    status: {
        type: String,
        enum: [
            'online',
            'offline',
            'busy',
            'in_consultation',
            'in_surgery',
            'on_break',
            'shift_ended',
            'on_leave',
        ],
        default: 'offline',
    },
    lastUpdatedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
exports.EmployeeStatus = (0, mongoose_1.model)('EmployeeStatus', EmployeeStatusSchema);
exports.default = exports.EmployeeStatus;
