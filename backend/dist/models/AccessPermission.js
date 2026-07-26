"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessPermission = void 0;
const mongoose_1 = require("mongoose");
const AccessPermissionSchema = new mongoose_1.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    module: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    action: {
        type: String,
        required: true,
        trim: true,
    },
    isSystem: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
exports.AccessPermission = (0, mongoose_1.model)('AccessPermission', AccessPermissionSchema);
exports.default = exports.AccessPermission;
