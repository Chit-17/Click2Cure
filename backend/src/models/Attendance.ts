import { Schema, model } from 'mongoose';

const AttendanceSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date, // Date of the attendance record (without time details)
      required: true,
    },
    shiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      default: null,
    },
    punchIn: {
      type: Date,
      required: true,
    },
    punchOut: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['online', 'offline', 'on_break', 'on_leave', 'shift_completed', 'left_early'],
      default: 'online',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    deviceInfo: {
      type: String,
      default: '',
    },
    totalWorkingHours: {
      type: Number,
      default: 0,
    },
    overtimeHours: {
      type: Number,
      default: 0,
    },
    leftEarly: {
      type: Boolean,
      default: false,
    },
    leftEarlyReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// One attendance record per employee per day
AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

export const Attendance = model('Attendance', AttendanceSchema);
export default Attendance;
