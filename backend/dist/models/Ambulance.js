"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ambulance = void 0;
const mongoose_1 = require("mongoose");
const AmbulanceSchema = new mongoose_1.Schema({
    vehicleNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['available', 'busy', 'maintenance'],
        default: 'available',
    },
    driverName: {
        type: String,
        required: true,
        trim: true,
    },
    driverTel: {
        type: String,
        required: true,
        trim: true,
    },
    type: {
        type: String,
        enum: ['basic', 'advanced'],
        default: 'basic',
    },
}, {
    timestamps: true,
});
exports.Ambulance = (0, mongoose_1.model)('Ambulance', AmbulanceSchema);
exports.default = exports.Ambulance;
