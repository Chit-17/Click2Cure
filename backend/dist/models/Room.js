"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Room = void 0;
const mongoose_1 = require("mongoose");
const RoomSchema = new mongoose_1.Schema({
    roomNumber: {
        type: String,
        required: true,
        trim: true,
    },
    wardId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Ward',
        required: true,
    },
    roomType: {
        type: String,
        enum: ['general', 'semi-private', 'private', 'icu'],
        required: true,
    },
    capacity: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
    },
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance'],
        default: 'available',
    },
}, {
    timestamps: true,
});
RoomSchema.index({ roomNumber: 1, wardId: 1 }, { unique: true });
exports.Room = (0, mongoose_1.model)('Room', RoomSchema);
exports.default = exports.Room;
