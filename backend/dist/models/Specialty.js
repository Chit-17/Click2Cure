"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Specialty = void 0;
const mongoose_1 = require("mongoose");
const SpecialtySchema = new mongoose_1.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
    },
    sname: {
        type: String,
        required: true,
        trim: true,
    },
}, {
    timestamps: true,
});
exports.Specialty = (0, mongoose_1.model)('Specialty', SpecialtySchema);
exports.default = exports.Specialty;
