import { Schema, model } from 'mongoose';

const InsuranceSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    providerName: {
      type: String,
      required: true,
      trim: true,
    },
    policyNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    coverageAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    claimedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'pending_approval'],
      default: 'pending_approval',
    },
  },
  {
    timestamps: true,
  }
);

export const Insurance = model('Insurance', InsuranceSchema);
export default Insurance;
