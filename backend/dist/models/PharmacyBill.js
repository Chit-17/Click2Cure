"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacyBill = void 0;
const mongoose_1 = require("mongoose");
const PharmacyBillSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    prescriptionId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'EMRRecord',
        default: null,
    },
    pharmacistId: {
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
            quantity: {
                type: Number,
                required: true,
                min: 1,
            },
            price: {
                type: Number,
                required: true,
                min: 0,
            },
        },
    ],
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'paid',
    },
}, {
    timestamps: true,
});
exports.PharmacyBill = (0, mongoose_1.model)('PharmacyBill', PharmacyBillSchema);
exports.default = exports.PharmacyBill;
