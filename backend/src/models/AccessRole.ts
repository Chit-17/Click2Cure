import { Schema, model } from 'mongoose';

const AccessRoleSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    hierarchyLevel: {
      type: Number,
      required: true,
      min: 0,
    },
    permissions: [
      {
        type: Schema.Types.ObjectId,
        ref: 'AccessPermission',
      },
    ],
    isSystem: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const AccessRole = model('AccessRole', AccessRoleSchema);
export default AccessRole;