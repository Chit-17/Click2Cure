"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Schedule = void 0;
const mongoose_1 = require("mongoose");
const ScheduleSchema = new mongoose_1.Schema({
    doctorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    scheduledate: {
        type: Date,
        required: true,
    },
    scheduletime: {
        type: String, // format: "HH:mm"
        required: true,
    },
    nop: {
        type: Number,
        required: true,
    },
}, {
    timestamps: true,
});
exports.Schedule = (0, mongoose_1.model)('Schedule', ScheduleSchema);
exports.default = exports.Schedule;
