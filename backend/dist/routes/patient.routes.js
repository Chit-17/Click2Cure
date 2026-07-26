"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const patient_controller_js_1 = require("../controllers/patient.controller.js");
const auth_js_1 = require("../middlewares/auth.js");
const router = (0, express_1.Router)();
router.get('/', auth_js_1.authenticateToken, (0, auth_js_1.authorizeRoles)('superadmin', 'admin', 'doctor'), patient_controller_js_1.getPatients);
router.get('/:id', auth_js_1.authenticateToken, (0, auth_js_1.authorizeRoles)('superadmin', 'admin', 'doctor'), patient_controller_js_1.getPatientById);
exports.default = router;
