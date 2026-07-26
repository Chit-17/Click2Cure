"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bill = void 0;
const mongoose_1 = require("mongoose");
const BillSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    billingDate: {
        type: Date,
        default: Date.now,
    },
    sourceModule: {
        type: String,
        enum: ['general', 'pharmacy', 'lab', 'ipd', 'opd'],
        default: 'general',
    },
    items: [
        {
            description: { type: String, required: true },
            amount: { type: Number, required: true, min: 0 },
        },
    ],
    tax: {
        type: Number,
        default: 0,
        min: 0,
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    insuranceClaimId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Insurance',
        default: null,
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'partially_paid'],
        default: 'pending',
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'insurance', 'upi'],
        default: 'cash',
    },
}, {
    timestamps: true,
});
exports.Bill = (0, mongoose_1.model)('Bill', BillSchema);
exports.default = exports.Bill;
