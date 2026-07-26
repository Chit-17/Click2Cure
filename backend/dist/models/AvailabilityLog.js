"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AvailabilityLog = void 0;
const mongoose_1 = require("mongoose");
const AvailabilityLogSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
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
exports.AvailabilityLog = (0, mongoose_1.model)('AvailabilityLog', AvailabilityLogSchema);
exports.default = exports.AvailabilityLog;
