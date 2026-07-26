import { Schema, model } from 'mongoose';

const StockMovementSchema = new Schema(
  {
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true,
    },
    movementType: {
      type: String,
      enum: ['purchase', 'sale', 'dispense', 'adjustment', 'expiry', 'return'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    referenceType: {
      type: String,
      trim: true,
      default: 'manual',
    },
    referenceId: {
      type: String,
      trim: true,
      default: null,
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const StockMovement = model('StockMovement', StockMovementSchema);
export default StockMovement;