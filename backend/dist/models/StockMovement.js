"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovement = void 0;
const mongoose_1 = require("mongoose");
const StockMovementSchema = new mongoose_1.Schema({
    medicineId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Medicine',
        required: true,
    },
    movementType: {
        type: String,
        enum: ['purchase', 'sale', 'dispense', 'adjustment', 'expiry', 'return'],
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
    },
    referenceType: {
        type: String,
        trim: true,
        default: 'manual',
    },
    referenceId: {
        type: String,
        trim: true,
        default: null,
    },
    performedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    notes: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});
exports.StockMovement = (0, mongoose_1.model)('StockMovement', StockMovementSchema);
exports.default = exports.StockMovement;
