import { Schema, model } from 'mongoose';

const IPDAdmissionSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bedId: {
      type: Schema.Types.ObjectId,
      ref: 'Bed',
      required: true,
    },
    admittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    attendingDoctorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    dischargeDate: {
      type: Date,
      default: null,
    },
    dischargeSummary: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['admitted', 'discharged'],
      default: 'admitted',
    },
    treatmentNotes: [
      {
        type: String,
        trim: true,
      },
    ],
    treatmentStatus: {
      type: String,
      enum: ['admitted', 'under_treatment', 'ready_for_discharge', 'discharged'],
      default: 'admitted',
    },
  },
  {
    timestamps: true,
  }
);

export const IPDAdmission = model('IPDAdmission', IPDAdmissionSchema);
export default IPDAdmission;
