import { Schema, model } from 'mongoose';

const SpecialtySchema = new Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    sname: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Specialty = model('Specialty', SpecialtySchema);
export default Specialty;
