import { Schema, model } from 'mongoose';

const AvailabilityLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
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

export const AvailabilityLog = model('AvailabilityLog', AvailabilityLogSchema);
export default AvailabilityLog;
