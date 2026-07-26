"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftRequest = void 0;
const mongoose_1 = require("mongoose");
const ShiftRequestSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    currentShiftId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Shift',
        default: null,
    },
    requestedShiftId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Shift',
        required: true,
    },
    requestedDate: {
        type: Date,
        required: true,
    },
    swapUserId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    reason: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'cancelled'],
        default: 'pending',
    },
    responseMessage: {
        type: String,
        trim: true,
        default: '',
    },
    actionedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    actionedAt: {
        type: Date,
        default: null,
    },
}, {
    timestamps: true,
});
exports.ShiftRequest = (0, mongoose_1.model)('ShiftRequest', ShiftRequestSchema);
exports.default = exports.ShiftRequest;
