"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessRole = void 0;
const mongoose_1 = require("mongoose");
const AccessRoleSchema = new mongoose_1.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    hierarchyLevel: {
        type: Number,
        required: true,
        min: 0,
    },
    permissions: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'AccessPermission',
        },
    ],
    isSystem: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
exports.AccessRole = (0, mongoose_1.model)('AccessRole', AccessRoleSchema);
exports.default = exports.AccessRole;
