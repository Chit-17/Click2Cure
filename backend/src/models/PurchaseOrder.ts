import { Schema, model } from 'mongoose';

const PurchaseOrderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    supplierName: {
      type: String,
      required: true,
      trim: true,
    },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    createdBy: {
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
        requestedQuantity: {
          type: Number,
          required: true,
          min: 1,
        },
        receivedQuantity: {
          type: Number,
          default: 0,
          min: 0,
        },
        unitCost: {
          type: Number,
          default: 0,
          min: 0,
        },
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'ordered', 'partial', 'received', 'cancelled'],
      default: 'draft',
    },
    expectedDeliveryDate: {
      type: Date,
      default: null,
    },
    receivedAt: {
      type: Date,
      default: null,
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

export const PurchaseOrder = model('PurchaseOrder', PurchaseOrderSchema);
export default PurchaseOrder;