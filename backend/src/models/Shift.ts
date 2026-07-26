import { Schema, model } from 'mongoose';

const ShiftSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String, // e.g. "07:00"
      required: true,
    },
    endTime: {
      type: String, // e.g. "15:00"
      required: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Shift = model('Shift', ShiftSchema);
export default Shift;
