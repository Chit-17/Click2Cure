import { Schema, model } from 'mongoose';

const BedSchema = new Schema(
  {
    bedNumber: {
      type: String,
      required: true,
      trim: true,
    },
    wardId: {
      type: Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance'],
      default: 'available',
    },
  },
  {
    timestamps: true,
  }
);

// Compounding unique bed number per ward
BedSchema.index({ bedNumber: 1, wardId: 1 }, { unique: true });

export const Bed = model('Bed', BedSchema);
export default Bed;
