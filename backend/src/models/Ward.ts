import { Schema, model } from 'mongoose';

const WardSchema = new Schema(
  {
    wardNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    wardType: {
      type: String,
      enum: ['general', 'semi-private', 'private', 'icu'],
      required: true,
    },
    totalBeds: {
      type: Number,
      required: true,
      default: 0,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Ward = model('Ward', WardSchema);
export default Ward;
