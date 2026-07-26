import { Schema, model } from 'mongoose';

const LabTestSchema = new Schema(
  {
    testName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'general',
    },
    cost: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const LabTest = model('LabTest', LabTestSchema);
export default LabTest;
