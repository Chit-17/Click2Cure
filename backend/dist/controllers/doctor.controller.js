"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSpecialties = exports.deleteDoctor = exports.updateDoctor = exports.createDoctor = exports.getDoctorById = exports.getDoctors = void 0;
const mongoose_1 = require("mongoose");
const User_js_1 = require("../models/User.js");
const Doctor_js_1 = require("../models/Doctor.js");
const Schedule_js_1 = require("../models/Schedule.js");
const Appointment_js_1 = require("../models/Appointment.js");
const Specialty_js_1 = require("../models/Specialty.js");
const Department_js_1 = require("../models/Department.js");
const doctor_validator_js_1 = require("../validators/doctor.validator.js");
const getDoctors = async (req, res, next) => {
    try {
        const { search, departmentId, specialty, status, sortBy = 'name', sortOrder = 'asc', page = '1', limit = '12' } = req.query;
        let query = {};
        if (search) {
            const searchStr = String(search);
            query = {
                $or: [
                    { name: { $regex: searchStr, $options: 'i' } },
                    { nic: { $regex: searchStr, $options: 'i' } },
                    { tel: { $regex: searchStr, $options: 'i' } },
                    { licenseNumber: { $regex: searchStr, $options: 'i' } },
                ],
            };
        }
        if (departmentId) {
            query.departmentId = String(departmentId);
        }
        if (specialty) {
            query.specialty = Number(specialty);
        }
        if (status) {
            query.status = String(status);
        }
        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.max(1, Math.min(48, Number(limit) || 12));
        const totalCount = await Doctor_js_1.Doctor.countDocuments(query);
        const doctors = await Doctor_js_1.Doctor.find(query)
            .skip((pageNumber - 1) * pageSize)
            .limit(pageSize)
            .populate({
            path: 'userId',
            select: 'email role',
        })
            .populate({
            path: 'departmentId',
            select: 'name description status',
        })
            .sort({ [String(sortBy)]: String(sortOrder) === 'desc' ? -1 : 1 });
        const enrichedDoctors = await Promise.all(doctors.map(async (doctor) => {
            const scheduleIds = await Schedule_js_1.Schedule.find({ doctorId: doctor._id }).distinct('_id');
            const appointments = await Appointment_js_1.Appointment.find({ scheduleId: { $in: scheduleIds } });
            const completedConsultations = appointments.filter((appointment) => appointment.status === 'completed').length;
            const appointmentsToday = appointments.filter((appointment) => {
                const appointmentDate = new Date(appointment.appodate);
                const today = new Date();
                return appointmentDate.toDateString() === today.toDateString();
            }).length;
            const totalPatients = new Set(appointments.map((appointment) => appointment.patientId.toString())).size;
            return {
                ...doctor.toObject(),
                totalPatients,
                appointmentsToday,
                completedConsultations,
            };
        }));
        const departments = await Department_js_1.Department.find({}).select('name');
        res.status(200).json({
            success: true,
            count: enrichedDoctors.length,
            data: enrichedDoctors,
            meta: {
                totalCount,
                page: pageNumber,
                limit: pageSize,
                totalPages: Math.ceil(totalCount / pageSize),
                departments,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDoctors = getDoctors;
const getDoctorById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const doctor = await Doctor_js_1.Doctor.findById(id).populate({
            path: 'userId',
            select: 'email role',
        }).populate({
            path: 'departmentId',
            select: 'name description status',
        });
        if (!doctor) {
            res.status(404).json({ success: false, message: 'Doctor not found' });
            return;
        }
        res.status(200).json({ success: true, data: doctor });
    }
    catch (error) {
        next(error);
    }
};
exports.getDoctorById = getDoctorById;
const createDoctor = async (req, res, next) => {
    try {
        const validatedData = doctor_validator_js_1.doctorSchema.parse(req.body);
        // Check if user already exists
        const existingUser = await User_js_1.User.findOne({ email: validatedData.email });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'Already have an account for this Email address.' });
            return;
        }
        // Create user
        const newUser = new User_js_1.User({
            email: validatedData.email,
            password: validatedData.password,
            role: 'doctor',
        });
        await newUser.save();
        // Create doctor profile
        const newDoctor = new Doctor_js_1.Doctor({
            userId: newUser._id,
            name: validatedData.name,
            nic: validatedData.nic,
            tel: validatedData.Tele,
            qualification: validatedData.qualification || 'MBBS',
            experienceYears: validatedData.experienceYears ?? 5,
            consultationFee: validatedData.consultationFee ?? 0,
            averageRating: validatedData.averageRating ?? 4.5,
            status: validatedData.status || 'available',
            departmentId: validatedData.departmentId ? new mongoose_1.Types.ObjectId(validatedData.departmentId) : null,
            specialty: validatedData.spec,
        });
        await newDoctor.save();
        res.status(201).json({ success: true, message: 'Doctor profile created successfully.', data: newDoctor });
    }
    catch (error) {
        next(error);
    }
};
exports.createDoctor = createDoctor;
const updateDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = doctor_validator_js_1.editDoctorSchema.parse(req.body);
        const doctor = await Doctor_js_1.Doctor.findById(id);
        if (!doctor) {
            res.status(404).json({ success: false, message: 'Doctor profile not found' });
            return;
        }
        const user = await User_js_1.User.findById(doctor.userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'Doctor user account not found' });
            return;
        }
        // Check if email changed and is taken
        if (validatedData.email && validatedData.email !== user.email) {
            const emailExists = await User_js_1.User.findOne({ email: validatedData.email });
            if (emailExists) {
                res.status(400).json({ success: false, message: 'Email address already in use' });
                return;
            }
            user.email = validatedData.email;
        }
        if (validatedData.password) {
            user.password = validatedData.password;
        }
        await user.save();
        doctor.name = validatedData.name;
        doctor.nic = validatedData.nic;
        doctor.tel = validatedData.Tele;
        doctor.qualification = validatedData.qualification || doctor.qualification;
        doctor.experienceYears = validatedData.experienceYears ?? doctor.experienceYears;
        doctor.consultationFee = validatedData.consultationFee ?? doctor.consultationFee;
        doctor.averageRating = validatedData.averageRating ?? doctor.averageRating;
        doctor.status = validatedData.status || doctor.status;
        doctor.departmentId = validatedData.departmentId ? new mongoose_1.Types.ObjectId(validatedData.departmentId) : doctor.departmentId;
        doctor.specialty = validatedData.spec;
        await doctor.save();
        res.status(200).json({ success: true, message: 'Doctor details updated successfully.', data: doctor });
    }
    catch (error) {
        next(error);
    }
};
exports.updateDoctor = updateDoctor;
const deleteDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        const doctor = await Doctor_js_1.Doctor.findById(id);
        if (!doctor) {
            res.status(404).json({ success: false, message: 'Doctor profile not found' });
            return;
        }
        // Find and delete all schedules by this doctor
        const schedules = await Schedule_js_1.Schedule.find({ doctorId: doctor._id });
        const scheduleIds = schedules.map(s => s._id);
        // Delete appointments associated with schedules
        await Appointment_js_1.Appointment.deleteMany({ scheduleId: { $in: scheduleIds } });
        await Schedule_js_1.Schedule.deleteMany({ doctorId: doctor._id });
        // Delete doctor and user
        await User_js_1.User.deleteOne({ _id: doctor.userId });
        await Doctor_js_1.Doctor.deleteOne({ _id: doctor._id });
        res.status(200).json({ success: true, message: 'Doctor profile and records deleted successfully.' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteDoctor = deleteDoctor;
const getSpecialties = async (req, res, next) => {
    try {
        const specialties = await Specialty_js_1.Specialty.find({}).sort({ sname: 1 });
        res.status(200).json({ success: true, count: specialties.length, data: specialties });
    }
    catch (error) {
        next(error);
    }
};
exports.getSpecialties = getSpecialties;
