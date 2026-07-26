import { Schema, model } from 'mongoose';

const ShiftRequestSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentShiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      default: null,
    },
    requestedShiftId: {
      type: Schema.Types.ObjectId,
      ref: 'Shift',
      required: true,
    },
    requestedDate: {
      type: Date,
      required: true,
    },
    swapUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    responseMessage: {
      type: String,
      trim: true,
      default: '',
    },
    actionedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    actionedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const ShiftRequest = model('ShiftRequest', ShiftRequestSchema);
export default ShiftRequest;
