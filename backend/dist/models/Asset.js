"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Asset = void 0;
const mongoose_1 = require("mongoose");
const AssetSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    serialNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['active', 'broken', 'repairing'],
        default: 'active',
    },
    category: {
        type: String,
        enum: ['medical', 'it', 'facility'],
        required: true,
    },
    acquisitionDate: {
        type: Date,
        required: true,
    },
    warrantyExpiry: {
        type: Date,
        required: true,
    },
}, {
    timestamps: true,
});
exports.Asset = (0, mongoose_1.model)('Asset', AssetSchema);
exports.default = exports.Asset;
