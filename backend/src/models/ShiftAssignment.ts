import { Schema, model } from 'mongoose';

const ShiftAssignmentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    shiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      required: true,
    },
    date: {
      type: Date, // Date of shift allocation (without time details, e.g. YYYY-MM-DD)
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate active shift assignments for same user on same day
ShiftAssignmentSchema.index({ userId: 1, date: 1 }, { unique: true });

export const ShiftAssignment = model('ShiftAssignment', ShiftAssignmentSchema);
export default ShiftAssignment;
