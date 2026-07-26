import { Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { Schedule } from '../models/Schedule.js';
import { Appointment } from '../models/Appointment.js';
import { Specialty } from '../models/Specialty.js';
import { Department } from '../models/Department.js';
import { AuthRequest } from '../middlewares/auth.js';
import { doctorSchema, editDoctorSchema } from '../validators/doctor.validator.js';

export const getDoctors = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, departmentId, specialty, status, sortBy = 'name', sortOrder = 'asc', page = '1', limit = '12' } = req.query;
    let query: any = {};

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

    const totalCount = await Doctor.countDocuments(query);

    const doctors = await Doctor.find(query)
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

    const enrichedDoctors = await Promise.all(
      doctors.map(async (doctor) => {
        const scheduleIds = await Schedule.find({ doctorId: doctor._id }).distinct('_id');
        const appointments = await Appointment.find({ scheduleId: { $in: scheduleIds } });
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
      })
    );

    const departments = await Department.find({}).select('name');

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
  } catch (error) {
    next(error);
  }
};

export const getDoctorById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findById(id).populate({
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
  } catch (error) {
    next(error);
  }
};

export const createDoctor = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validatedData = doctorSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Already have an account for this Email address.' });
      return;
    }

    // Create user
    const newUser = new User({
      email: validatedData.email,
      password: validatedData.password,
      role: 'doctor',
    });
    await newUser.save();

    // Create doctor profile
    const newDoctor = new Doctor({
      userId: newUser._id,
      name: validatedData.name,
      nic: validatedData.nic,
      tel: validatedData.Tele,
      qualification: validatedData.qualification || 'MBBS',
      experienceYears: validatedData.experienceYears ?? 5,
      consultationFee: validatedData.consultationFee ?? 0,
      averageRating: validatedData.averageRating ?? 4.5,
      status: validatedData.status || 'available',
      departmentId: validatedData.departmentId ? new Types.ObjectId(validatedData.departmentId) : null,
      specialty: validatedData.spec,
    });
    await newDoctor.save();

    res.status(201).json({ success: true, message: 'Doctor profile created successfully.', data: newDoctor });
  } catch (error) {
    next(error);
  }
};

export const updateDoctor = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = editDoctorSchema.parse(req.body);

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      res.status(404).json({ success: false, message: 'Doctor profile not found' });
      return;
    }

    const user = await User.findById(doctor.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'Doctor user account not found' });
      return;
    }

    // Check if email changed and is taken
    if (validatedData.email && validatedData.email !== user.email) {
      const emailExists = await User.findOne({ email: validatedData.email });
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
    doctor.departmentId = validatedData.departmentId ? new Types.ObjectId(validatedData.departmentId) : doctor.departmentId;
    doctor.specialty = validatedData.spec;
    await doctor.save();

    res.status(200).json({ success: true, message: 'Doctor details updated successfully.', data: doctor });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      res.status(404).json({ success: false, message: 'Doctor profile not found' });
      return;
    }

    // Find and delete all schedules by this doctor
    const schedules = await Schedule.find({ doctorId: doctor._id });
    const scheduleIds = schedules.map(s => s._id);

    // Delete appointments associated with schedules
    await Appointment.deleteMany({ scheduleId: { $in: scheduleIds } });
    await Schedule.deleteMany({ doctorId: doctor._id });

    // Delete doctor and user
    await User.deleteOne({ _id: doctor.userId });
    await Doctor.deleteOne({ _id: doctor._id });

    res.status(200).json({ success: true, message: 'Doctor profile and records deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const getSpecialties = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const specialties = await Specialty.find({}).sort({ sname: 1 });
    res.status(200).json({ success: true, count: specialties.length, data: specialties });
  } catch (error) {
    next(error);
  }
};

