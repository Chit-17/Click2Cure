"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabTest = void 0;
const mongoose_1 = require("mongoose");
const LabTestSchema = new mongoose_1.Schema({
    testName: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    category: {
        type: String,
        trim: true,
        default: 'general',
    },
    cost: {
        type: Number,
        required: true,
        min: 0,
    },
}, {
    timestamps: true,
});
exports.LabTest = (0, mongoose_1.model)('LabTest', LabTestSchema);
exports.default = exports.LabTest;
