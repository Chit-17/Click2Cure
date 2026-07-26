"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bed = void 0;
const mongoose_1 = require("mongoose");
const BedSchema = new mongoose_1.Schema({
    bedNumber: {
        type: String,
        required: true,
        trim: true,
    },
    wardId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Ward',
        required: true,
    },
    roomId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Room',
        default: null,
    },
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance'],
        default: 'available',
    },
}, {
    timestamps: true,
});
// Compounding unique bed number per ward
BedSchema.index({ bedNumber: 1, wardId: 1 }, { unique: true });
exports.Bed = (0, mongoose_1.model)('Bed', BedSchema);
exports.default = exports.Bed;
