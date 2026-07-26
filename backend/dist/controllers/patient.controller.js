"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPatientById = exports.getPatients = void 0;
const Patient_js_1 = require("../models/Patient.js");
const getPatients = async (req, res, next) => {
    try {
        const { search } = req.query;
        let query = {};
        if (search) {
            const searchStr = String(search);
            query = {
                $or: [
                    { name: { $regex: searchStr, $options: 'i' } },
                    { nic: { $regex: searchStr, $options: 'i' } },
                    { tel: { $regex: searchStr, $options: 'i' } },
                    { address: { $regex: searchStr, $options: 'i' } },
                ],
            };
        }
        const patients = await Patient_js_1.Patient.find(query).populate({
            path: 'userId',
            select: 'email role',
        });
        res.status(200).json({ success: true, count: patients.length, data: patients });
    }
    catch (error) {
        next(error);
    }
};
exports.getPatients = getPatients;
const getPatientById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const patient = await Patient_js_1.Patient.findById(id).populate({
            path: 'userId',
            select: 'email role',
        });
        if (!patient) {
            res.status(404).json({ success: false, message: 'Patient not found' });
            return;
        }
        res.status(200).json({ success: true, data: patient });
    }
    catch (error) {
        next(error);
    }
};
exports.getPatientById = getPatientById;
