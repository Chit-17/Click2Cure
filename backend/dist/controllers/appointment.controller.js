"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAppointment = exports.createAppointment = exports.getAppointments = void 0;
const Appointment_js_1 = require("../models/Appointment.js");
const Schedule_js_1 = require("../models/Schedule.js");
const Patient_js_1 = require("../models/Patient.js");
const Doctor_js_1 = require("../models/Doctor.js");
const getAppointments = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { role, id } = req.user;
        let query = {};
        if (role === 'patient') {
            const patient = await Patient_js_1.Patient.findOne({ userId: id });
            if (!patient) {
                res.status(200).json({ success: true, count: 0, data: [] });
                return;
            }
            query.patientId = patient._id;
        }
        else if (role === 'doctor') {
            const doctor = await Doctor_js_1.Doctor.findOne({ userId: id });
            if (!doctor) {
                res.status(200).json({ success: true, count: 0, data: [] });
                return;
            }
            // Fetch all schedules for this doctor
            const doctorSchedules = await Schedule_js_1.Schedule.find({ doctorId: doctor._id });
            const scheduleIds = doctorSchedules.map(s => s._id);
            query.scheduleId = { $in: scheduleIds };
        }
        const appointments = await Appointment_js_1.Appointment.find(query)
            .populate('patientId')
            .populate({
            path: 'scheduleId',
            populate: {
                path: 'doctorId',
            },
        })
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: appointments.length, data: appointments });
    }
    catch (error) {
        next(error);
    }
};
exports.getAppointments = getAppointments;
const createAppointment = async (req, res, next) => {
    try {
        if (!req.user || req.user.role !== 'patient') {
            res.status(403).json({ success: false, message: 'Only patients can book appointments.' });
            return;
        }
        const { scheduleId } = req.body;
        if (!scheduleId) {
            res.status(400).json({ success: false, message: 'Schedule session ID is required.' });
            return;
        }
        const schedule = await Schedule_js_1.Schedule.findById(scheduleId);
        if (!schedule) {
            res.status(404).json({ success: false, message: 'Schedule session not found.' });
            return;
        }
        const patient = await Patient_js_1.Patient.findOne({ userId: req.user.id });
        if (!patient) {
            res.status(404).json({ success: false, message: 'Patient profile not found.' });
            return;
        }
        // Check if patient already booked this session
        const alreadyBooked = await Appointment_js_1.Appointment.findOne({ patientId: patient._id, scheduleId });
        if (alreadyBooked) {
            res.status(400).json({ success: false, message: 'You have already booked this session.' });
            return;
        }
        // Calculate slots
        const currentBookingsCount = await Appointment_js_1.Appointment.countDocuments({ scheduleId });
        if (currentBookingsCount >= schedule.nop) {
            res.status(400).json({ success: false, message: 'This session is fully booked.' });
            return;
        }
        const apponum = currentBookingsCount + 1;
        const newAppointment = new Appointment_js_1.Appointment({
            patientId: patient._id,
            apponum,
            scheduleId,
            appodate: new Date(),
        });
        await newAppointment.save();
        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully.',
            data: newAppointment,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createAppointment = createAppointment;
const deleteAppointment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const appointment = await Appointment_js_1.Appointment.findById(id);
        if (!appointment) {
            res.status(404).json({ success: false, message: 'Appointment not found.' });
            return;
        }
        // Check authorization: Admin can delete anything; Patient/Doctor can only delete if it belongs to them
        if (req.user?.role === 'patient') {
            const patient = await Patient_js_1.Patient.findOne({ userId: req.user.id });
            if (!patient || patient._id.toString() !== appointment.patientId.toString()) {
                res.status(403).json({ success: false, message: 'Access denied. You cannot cancel this booking.' });
                return;
            }
        }
        else if (req.user?.role === 'doctor') {
            const doctor = await Doctor_js_1.Doctor.findOne({ userId: req.user.id });
            const schedule = await Schedule_js_1.Schedule.findById(appointment.scheduleId);
            if (!doctor || !schedule || schedule.doctorId.toString() !== doctor._id.toString()) {
                res.status(403).json({ success: false, message: 'Access denied. You cannot cancel this booking.' });
                return;
            }
        }
        await Appointment_js_1.Appointment.deleteOne({ _id: appointment._id });
        res.status(200).json({ success: true, message: 'Appointment cancelled successfully.' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteAppointment = deleteAppointment;
