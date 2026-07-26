"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSchedule = exports.createSchedule = exports.getScheduleById = exports.getSchedules = void 0;
const Schedule_js_1 = require("../models/Schedule.js");
const Appointment_js_1 = require("../models/Appointment.js");
const Doctor_js_1 = require("../models/Doctor.js");
const Attendance_js_1 = require("../models/Attendance.js");
const EmployeeStatus_js_1 = require("../models/EmployeeStatus.js");
const schedule_validator_js_1 = require("../validators/schedule.validator.js");
const getSchedules = async (req, res, next) => {
    try {
        const { doctorId, date, search, todayOrFuture } = req.query;
        let query = {};
        if (doctorId) {
            query.doctorId = doctorId;
        }
        if (date) {
            const searchDate = new Date(String(date));
            const startOfDay = new Date(searchDate.setUTCHours(0, 0, 0, 0));
            const endOfDay = new Date(searchDate.setUTCHours(23, 59, 59, 999));
            query.scheduledate = { $gte: startOfDay, $lte: endOfDay };
        }
        else if (todayOrFuture === 'true') {
            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);
            query.scheduledate = { $gte: today };
        }
        if (search) {
            const searchStr = String(search);
            query.title = { $regex: searchStr, $options: 'i' };
        }
        const schedules = await Schedule_js_1.Schedule.find(query)
            .populate('doctorId')
            .sort({ scheduledate: 1, scheduletime: 1 });
        // For each schedule, let's attach the count of booked appointments
        const schedulesWithBookings = await Promise.all(schedules.map(async (schedule) => {
            const bookedCount = await Appointment_js_1.Appointment.countDocuments({ scheduleId: schedule._id });
            return {
                ...schedule.toObject(),
                bookedCount,
                slotsAvailable: Math.max(0, schedule.nop - bookedCount),
            };
        }));
        res.status(200).json({ success: true, count: schedulesWithBookings.length, data: schedulesWithBookings });
    }
    catch (error) {
        next(error);
    }
};
exports.getSchedules = getSchedules;
const getScheduleById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const schedule = await Schedule_js_1.Schedule.findById(id).populate('doctorId');
        if (!schedule) {
            res.status(404).json({ success: false, message: 'Schedule session not found' });
            return;
        }
        const bookedCount = await Appointment_js_1.Appointment.countDocuments({ scheduleId: schedule._id });
        res.status(200).json({
            success: true,
            data: {
                ...schedule.toObject(),
                bookedCount,
                slotsAvailable: Math.max(0, schedule.nop - bookedCount),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getScheduleById = getScheduleById;
const createSchedule = async (req, res, next) => {
    try {
        const validatedData = schedule_validator_js_1.scheduleSchema.parse(req.body);
        const doctor = await Doctor_js_1.Doctor.findById(validatedData.docid);
        if (!doctor) {
            res.status(404).json({ success: false, message: 'Doctor not found.' });
            return;
        }
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        const attendance = await Attendance_js_1.Attendance.findOne({
            userId: doctor.userId,
            date: { $gte: startOfToday, $lte: endOfToday },
            punchOut: null,
        });
        const empStatus = await EmployeeStatus_js_1.EmployeeStatus.findOne({ userId: doctor.userId });
        if (!attendance || !empStatus || empStatus.status !== 'online') {
            res.status(400).json({
                success: false,
                message: 'Doctor is currently offline or not punched in. Scheduling unavailable.',
            });
            return;
        }
        const newSchedule = new Schedule_js_1.Schedule({
            doctorId: validatedData.docid,
            title: validatedData.title,
            scheduledate: new Date(validatedData.date),
            scheduletime: validatedData.time,
            nop: validatedData.nop,
        });
        await newSchedule.save();
        res.status(201).json({ success: true, message: 'Schedule session created successfully.', data: newSchedule });
    }
    catch (error) {
        next(error);
    }
};
exports.createSchedule = createSchedule;
const deleteSchedule = async (req, res, next) => {
    try {
        const { id } = req.params;
        const schedule = await Schedule_js_1.Schedule.findById(id);
        if (!schedule) {
            res.status(404).json({ success: false, message: 'Schedule session not found' });
            return;
        }
        // Delete all appointments for this schedule
        await Appointment_js_1.Appointment.deleteMany({ scheduleId: schedule._id });
        // Delete schedule
        await Schedule_js_1.Schedule.deleteOne({ _id: schedule._id });
        res.status(200).json({ success: true, message: 'Schedule session and all booked appointments deleted.' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteSchedule = deleteSchedule;
