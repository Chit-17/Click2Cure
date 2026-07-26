"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_js_1 = require("../controllers/dashboard.controller.js");
const auth_js_1 = require("../middlewares/auth.js");
const router = (0, express_1.Router)();
router.get('/', auth_js_1.authenticateToken, dashboard_controller_js_1.getDashboardStats);
exports.default = router;
