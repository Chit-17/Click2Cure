"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Shift = void 0;
const mongoose_1 = require("mongoose");
const ShiftSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    startTime: {
        type: String, // e.g. "07:00"
        required: true,
    },
    endTime: {
        type: String, // e.g. "15:00"
        required: true,
    },
    departmentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        default: null,
    },
}, {
    timestamps: true,
});
exports.Shift = (0, mongoose_1.model)('Shift', ShiftSchema);
exports.default = exports.Shift;
