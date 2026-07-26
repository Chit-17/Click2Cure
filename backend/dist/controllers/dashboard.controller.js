"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const Doctor_js_1 = require("../models/Doctor.js");
const Patient_js_1 = require("../models/Patient.js");
const Schedule_js_1 = require("../models/Schedule.js");
const Appointment_js_1 = require("../models/Appointment.js");
const getDashboardStats = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        const { role, id } = req.user;
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const endOfToday = new Date(today);
        endOfToday.setUTCHours(23, 59, 59, 999);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        if (role === 'admin' || role === 'superadmin' || role === 'receptionist') {
            const docCount = await Doctor_js_1.Doctor.countDocuments({});
            const patientCount = await Patient_js_1.Patient.countDocuments({});
            const appoCount = await Appointment_js_1.Appointment.countDocuments({ appodate: { $gte: today } });
            const sessionCount = await Schedule_js_1.Schedule.countDocuments({
                scheduledate: { $gte: today, $lte: endOfToday },
            });
            // Upcoming appointments (next 7 days)
            const upcomingAppointments = await Appointment_js_1.Appointment.find({
                appodate: { $gte: today, $lte: nextWeek }
            })
                .populate('patientId')
                .populate({
                path: 'scheduleId',
                populate: { path: 'doctorId' },
            })
                .limit(10)
                .sort({ appodate: -1 });
            // Upcoming sessions (next 7 days)
            const upcomingSessions = await Schedule_js_1.Schedule.find({
                scheduledate: { $gte: today, $lte: nextWeek },
            })
                .populate('doctorId')
                .limit(10)
                .sort({ scheduledate: 1, scheduletime: 1 });
            res.status(200).json({
                success: true,
                stats: {
                    doctors: docCount,
                    patients: patientCount,
                    newBookings: appoCount,
                    todaySessions: sessionCount,
                },
                upcomingAppointments,
                upcomingSessions,
            });
            return;
        }
        if (role === 'doctor') {
            const doctor = await Doctor_js_1.Doctor.findOne({ userId: id });
            if (!doctor) {
                res.status(404).json({ success: false, message: 'Doctor profile not found.' });
                return;
            }
            const schedules = await Schedule_js_1.Schedule.find({ doctorId: doctor._id });
            const scheduleIds = schedules.map(s => s._id);
            const appointmentsCount = await Appointment_js_1.Appointment.countDocuments({ scheduleId: { $in: scheduleIds } });
            const sessionsCount = await Schedule_js_1.Schedule.countDocuments({
                doctorId: doctor._id,
                scheduledate: { $gte: today, $lte: endOfToday },
            });
            // Distinct patients seen by this doctor
            const uniquePatients = await Appointment_js_1.Appointment.distinct('patientId', { scheduleId: { $in: scheduleIds } });
            const upcomingAppointments = await Appointment_js_1.Appointment.find({
                scheduleId: { $in: scheduleIds },
                appodate: { $gte: today, $lte: nextWeek },
            })
                .populate('patientId')
                .populate('scheduleId')
                .limit(10)
                .sort({ appodate: -1 });
            const upcomingSessions = await Schedule_js_1.Schedule.find({
                doctorId: doctor._id,
                scheduledate: { $gte: today, $lte: nextWeek },
            })
                .limit(10)
                .sort({ scheduledate: 1, scheduletime: 1 });
            res.status(200).json({
                success: true,
                stats: {
                    appointments: appointmentsCount,
                    todaySessions: sessionsCount,
                    patients: uniquePatients.length,
                },
                upcomingAppointments,
                upcomingSessions,
            });
            return;
        }
        if (role === 'patient') {
            const patient = await Patient_js_1.Patient.findOne({ userId: id });
            if (!patient) {
                res.status(404).json({ success: false, message: 'Patient profile not found.' });
                return;
            }
            const appointmentsCount = await Appointment_js_1.Appointment.countDocuments({ patientId: patient._id });
            const totalDoctorsCount = await Doctor_js_1.Doctor.countDocuments({});
            const activeSessionsCount = await Schedule_js_1.Schedule.countDocuments({ scheduledate: { $gte: today } });
            const myUpcomingAppointments = await Appointment_js_1.Appointment.find({
                patientId: patient._id,
            })
                .populate({
                path: 'scheduleId',
                populate: { path: 'doctorId' },
            })
                .limit(10)
                .sort({ appodate: -1 });
            res.status(200).json({
                success: true,
                stats: {
                    bookings: appointmentsCount,
                    doctors: totalDoctorsCount,
                    activeSessions: activeSessionsCount,
                },
                myUpcomingAppointments,
            });
            return;
        }
        res.status(200).json({
            success: true,
            stats: {},
            upcomingAppointments: [],
            upcomingSessions: [],
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDashboardStats = getDashboardStats;
