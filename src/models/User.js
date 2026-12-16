import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      default: "student",
    },
    rollOrEmpId: {
      type: String,
      required: [true, "Roll No or Employee ID is required"],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      default: "Computer Science",
    },
    semester: {
      type: Number,
      default: 1, // Students ke liye (1 to 8)
    },
    phone: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);