import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    date: {
      type: String, // Format: "YYYY-MM-DD" (e.g. "2026-12-14")
      required: true,
    },
    records: [
      {
        studentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        status: {
          type: String,
          enum: ["Present", "Absent", "Leave"],
          default: "Present",
        },
      },
    ],
  },
  { timestamps: true }
);

// Ek course ki ek date par sirf ek attendance sheet ban sake
AttendanceSchema.index({ courseId: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model("Attendance", AttendanceSchema);