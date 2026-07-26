"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrder = void 0;
const mongoose_1 = require("mongoose");
const PurchaseOrderSchema = new mongoose_1.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    supplierName: {
        type: String,
        required: true,
        trim: true,
    },
    supplierId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Supplier',
        default: null,
    },
    departmentId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        default: null,
    },
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    items: [
        {
            medicineId: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: 'Medicine',
                required: true,
            },
            requestedQuantity: {
                type: Number,
                required: true,
                min: 1,
            },
            receivedQuantity: {
                type: Number,
                default: 0,
                min: 0,
            },
            unitCost: {
                type: Number,
                default: 0,
                min: 0,
            },
        },
    ],
    status: {
        type: String,
        enum: ['draft', 'ordered', 'partial', 'received', 'cancelled'],
        default: 'draft',
    },
    expectedDeliveryDate: {
        type: Date,
        default: null,
    },
    receivedAt: {
        type: Date,
        default: null,
    },
    notes: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});
exports.PurchaseOrder = (0, mongoose_1.model)('PurchaseOrder', PurchaseOrderSchema);
exports.default = exports.PurchaseOrder;
