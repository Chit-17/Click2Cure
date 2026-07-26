import { Schema, model } from 'mongoose';

const AssetSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    serialNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'broken', 'repairing'],
      default: 'active',
    },
    category: {
      type: String,
      enum: ['medical', 'it', 'facility'],
      required: true,
    },
    acquisitionDate: {
      type: Date,
      required: true,
    },
    warrantyExpiry: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Asset = model('Asset', AssetSchema);
export default Asset;
