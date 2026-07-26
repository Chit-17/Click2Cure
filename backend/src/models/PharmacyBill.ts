import { Schema, model } from 'mongoose';

const PharmacyBillSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    prescriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'EMRRecord',
      default: null,
    },
    pharmacistId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        medicineId: {
          type: Schema.Types.ObjectId,
          ref: 'Medicine',
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'paid',
    },
  },
  {
    timestamps: true,
  }
);

export const PharmacyBill = model('PharmacyBill', PharmacyBillSchema);
export default PharmacyBill;
