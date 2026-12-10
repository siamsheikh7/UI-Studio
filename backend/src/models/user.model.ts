import mongoose from "mongoose";

interface User {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  role: "user" | "admin";
  isEmailVerified: boolean;
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new mongoose.Schema<User>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, trim: true, maxlength: 2048 },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
    },
    isEmailVerified: { type: Boolean, default: false, required: true },
    refreshTokenHash: { type: String, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, result) => {
        const {
          passwordHash: _passwordHash,
          refreshTokenHash: _refreshTokenHash,
          __v: _version,
          ...safeResult
        } = result;
        return safeResult;
      },
    },
    toObject: {
      transform: (_document, result) => {
        const {
          passwordHash: _passwordHash,
          refreshTokenHash: _refreshTokenHash,
          __v: _version,
          ...safeResult
        } = result;
        return safeResult;
      },
    },
  }
);

export type UserDocument = mongoose.HydratedDocument<User>;

const User =
  (mongoose.models.User as mongoose.Model<User> | undefined) ??
  mongoose.model<User>("User", userSchema);

export default User;
