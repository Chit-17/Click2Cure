import { Schema, model } from 'mongoose';

const RoomSchema = new Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    wardId: {
      type: Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    roomType: {
      type: String,
      enum: ['general', 'semi-private', 'private', 'icu'],
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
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

RoomSchema.index({ roomNumber: 1, wardId: 1 }, { unique: true });

export const Room = model('Room', RoomSchema);
export default Room;