"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Medicine = void 0;
const mongoose_1 = require("mongoose");
const MedicineSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    batchNumber: {
        type: String,
        required: true,
        trim: true,
    },
    expiryDate: {
        type: Date,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
    },
    reorderLevel: {
        type: Number,
        default: 0,
        min: 0,
    },
    unit: {
        type: String,
        trim: true,
        default: 'tablet',
    },
    category: {
        type: String,
        trim: true,
        default: 'general',
    },
    supplierId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Supplier',
        default: null,
    },
    purchasePrice: {
        type: Number,
        required: true,
        min: 0,
    },
    sellingPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    manufacturer: {
        type: String,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
exports.Medicine = (0, mongoose_1.model)('Medicine', MedicineSchema);
exports.default = exports.Medicine;
