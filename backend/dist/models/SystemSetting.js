"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemSetting = void 0;
const mongoose_1 = require("mongoose");
const SystemSettingSchema = new mongoose_1.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    category: {
        type: String,
        required: true,
        trim: true,
    },
    value: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true,
    },
    description: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});
exports.SystemSetting = (0, mongoose_1.model)('SystemSetting', SystemSettingSchema);
exports.default = exports.SystemSetting;
