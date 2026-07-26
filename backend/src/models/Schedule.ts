import { Schema, model } from 'mongoose';

const ScheduleSchema = new Schema(
  {
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    scheduledate: {
      type: Date,
      required: true,
    },
    scheduletime: {
      type: String, // format: "HH:mm"
      required: true,
    },
    nop: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Schedule = model('Schedule', ScheduleSchema);
export default Schedule;
