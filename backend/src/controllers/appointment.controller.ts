import { Response, NextFunction } from 'express';
import { Appointment } from '../models/Appointment.js';
import { Schedule } from '../models/Schedule.js';
import { Patient } from '../models/Patient.js';
import { Doctor } from '../models/Doctor.js';
import { AuthRequest } from '../middlewares/auth.js';

export const getAppointments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { role, id } = req.user;
    let query: any = {};

    if (role === 'patient') {
      const patient = await Patient.findOne({ userId: id });
      if (!patient) {
        res.status(200).json({ success: true, count: 0, data: [] });
        return;
      }
      query.patientId = patient._id;
    } else if (role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: id });
      if (!doctor) {
        res.status(200).json({ success: true, count: 0, data: [] });
        return;
      }
      // Fetch all schedules for this doctor
      const doctorSchedules = await Schedule.find({ doctorId: doctor._id });
      const scheduleIds = doctorSchedules.map(s => s._id);
      query.scheduleId = { $in: scheduleIds };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId')
      .populate({
        path: 'scheduleId',
        populate: {
          path: 'doctorId',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    next(error);
  }
};

export const createAppointment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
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

    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) {
      res.status(404).json({ success: false, message: 'Schedule session not found.' });
      return;
    }

    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) {
      res.status(404).json({ success: false, message: 'Patient profile not found.' });
      return;
    }

    // Check if patient already booked this session
    const alreadyBooked = await Appointment.findOne({ patientId: patient._id, scheduleId });
    if (alreadyBooked) {
      res.status(400).json({ success: false, message: 'You have already booked this session.' });
      return;
    }

    // Calculate slots
    const currentBookingsCount = await Appointment.countDocuments({ scheduleId });
    if (currentBookingsCount >= schedule.nop) {
      res.status(400).json({ success: false, message: 'This session is fully booked.' });
      return;
    }

    const apponum = currentBookingsCount + 1;

    const newAppointment = new Appointment({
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
  } catch (error) {
    next(error);
  }
};

export const deleteAppointment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      res.status(404).json({ success: false, message: 'Appointment not found.' });
      return;
    }

    // Check authorization: Admin can delete anything; Patient/Doctor can only delete if it belongs to them
    if (req.user?.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user.id });
      if (!patient || patient._id.toString() !== appointment.patientId.toString()) {
        res.status(403).json({ success: false, message: 'Access denied. You cannot cancel this booking.' });
        return;
      }
    } else if (req.user?.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user.id });
      const schedule = await Schedule.findById(appointment.scheduleId);
      if (!doctor || !schedule || schedule.doctorId.toString() !== doctor._id.toString()) {
        res.status(403).json({ success: false, message: 'Access denied. You cannot cancel this booking.' });
        return;
      }
    }

    await Appointment.deleteOne({ _id: appointment._id });

    res.status(200).json({ success: true, message: 'Appointment cancelled successfully.' });
  } catch (error) {
    next(error);
  }
};
