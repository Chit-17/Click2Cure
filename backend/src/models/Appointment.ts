import { Schema, model } from 'mongoose';

const AppointmentSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    apponum: {
      type: Number,
      required: true,
    },
    scheduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Schedule',
      required: true,
    },
    appodate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['scheduled', 'checked_in', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

export const Appointment = model('Appointment', AppointmentSchema);
export default Appointment;
