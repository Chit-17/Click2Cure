import { Schema, model } from 'mongoose';

const LabRequestSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'LabTest',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'sample_collected', 'processing', 'completed', 'cancelled'],
      default: 'pending',
    },
    sampleDetails: {
      type: String,
      trim: true,
    },
    sampleCollectedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    sampleCollectedAt: {
      type: Date,
      default: null,
    },
    resultText: {
      type: String,
      trim: true,
    },
    reportFileUrl: {
      type: String,
      trim: true,
    },
    technicianId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    requestedDate: {
      type: Date,
      default: Date.now,
    },
    completedDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const LabRequest = model('LabRequest', LabRequestSchema);
export default LabRequest;
