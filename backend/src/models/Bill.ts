import { Schema, model } from 'mongoose';

const BillSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    billingDate: {
      type: Date,
      default: Date.now,
    },
    sourceModule: {
      type: String,
      enum: ['general', 'pharmacy', 'lab', 'ipd', 'opd'],
      default: 'general',
    },
    items: [
      {
        description: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
      },
    ],
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    insuranceClaimId: {
      type: Schema.Types.ObjectId,
      ref: 'Insurance',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'partially_paid'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'insurance', 'upi'],
      default: 'cash',
    },
  },
  {
    timestamps: true,
  }
);

export const Bill = model('Bill', BillSchema);
export default Bill;
