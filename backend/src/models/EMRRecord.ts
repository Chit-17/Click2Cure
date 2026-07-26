import { Schema, model } from 'mongoose';

const EMRRecordSchema = new Schema(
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
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    encounterType: {
      type: String,
      enum: ['opd', 'ipd', 'emergency', 'follow_up'],
      default: 'opd',
    },
    diagnoses: [
      {
        type: String,
        trim: true,
      },
    ],
    prescriptions: [
      {
        medicineName: { type: String, required: true },
        dosage: { type: String, required: true },
        duration: { type: String, required: true },
        instructions: { type: String },
      },
    ],
    allergies: [
      {
        type: String,
        trim: true,
      },
    ],
    vaccinations: [
      {
        type: String,
        trim: true,
      },
    ],
    clinicalNotes: {
      type: String,
      trim: true,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const EMRRecord = model('EMRRecord', EMRRecordSchema);
export default EMRRecord;
