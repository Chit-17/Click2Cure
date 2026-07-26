import { Schema, model } from 'mongoose';

const AttendanceAuditSchema = new Schema(
  {
    attendanceId: {
      type: Schema.Types.ObjectId,
      ref: 'Attendance',
      required: true,
    },
    actionedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    details: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const AttendanceAudit = model('AttendanceAudit', AttendanceAuditSchema);
export default AttendanceAudit;
