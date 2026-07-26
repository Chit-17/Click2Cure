"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Appointment = void 0;
const mongoose_1 = require("mongoose");
const AppointmentSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true,
    },
    apponum: {
        type: Number,
        required: true,
    },
    scheduleId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Schedule',
        required: true,
    },
    appodate: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['scheduled', 'checked_in', 'completed', 'cancelled', 'no_show'],
        default: 'scheduled',
    },
}, {
    timestamps: true,
});
exports.Appointment = (0, mongoose_1.model)('Appointment', AppointmentSchema);
exports.default = exports.Appointment;
