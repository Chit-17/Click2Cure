import { Schema, model } from 'mongoose';

const AmbulanceSchema = new Schema(
  {
    vehicleNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['available', 'busy', 'maintenance'],
      default: 'available',
    },
    driverName: {
      type: String,
      required: true,
      trim: true,
    },
    driverTel: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['basic', 'advanced'],
      default: 'basic',
    },
  },
  {
    timestamps: true,
  }
);

export const Ambulance = model('Ambulance', AmbulanceSchema);
export default Ambulance;
