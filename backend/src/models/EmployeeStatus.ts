import { Schema, model } from 'mongoose';

const EmployeeStatusSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: [
        'online',
        'offline',
        'busy',
        'in_consultation',
        'in_surgery',
        'on_break',
        'shift_ended',
        'on_leave',
      ],
      default: 'offline',
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const EmployeeStatus = model('EmployeeStatus', EmployeeStatusSchema);
export default EmployeeStatus;
