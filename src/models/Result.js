import mongoose from "mongoose";

const ResultSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    sessional: {
      type: Number,
      default: 0, // Out of 20
    },
    midTerm: {
      type: Number,
      default: 0, // Out of 30
    },
    finalTerm: {
      type: Number,
      default: 0, // Out of 50
    },
    totalMarks: {
      type: Number,
      default: 0, // Out of 100
    },
    grade: {
      type: String,
      default: "F",
    },
    gpa: {
      type: Number,
      default: 0.0,
    },
  },
  { timestamps: true }
);

// Ek student ka ek course mein ek hi result record ho
ResultSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

export default mongoose.models.Result || mongoose.model("Result", ResultSchema);