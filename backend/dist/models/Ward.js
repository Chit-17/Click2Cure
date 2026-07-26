"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ward = void 0;
const mongoose_1 = require("mongoose");
const WardSchema = new mongoose_1.Schema({
    wardNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    wardType: {
        type: String,
        enum: ['general', 'semi-private', 'private', 'icu'],
        required: true,
    },
    totalBeds: {
        type: Number,
        required: true,
        default: 0,
    },
    departmentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        required: true,
    },
}, {
    timestamps: true,
});
exports.Ward = (0, mongoose_1.model)('Ward', WardSchema);
exports.default = exports.Ward;
