import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Assignment from "@/models/Assignment";
import "@/models/Course";
import "@/models/User";

// Server-side Zod Validation Schema
const assignmentSchema = z.object({
  courseId: z.string().min(1, "Course is required"),
  teacherId: z.string().min(1, "Teacher ID is required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  deadline: z.string().min(1, "Deadline is required"),
  totalMarks: z.coerce.number().min(1).max(100),
});

// Assignments fetch karne ke liye (Teacher ya Course ke hisab se)
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get("teacherId");
    const courseId = searchParams.get("courseId");

    let filter = {};
    if (teacherId) filter.teacherId = teacherId;
    if (courseId) filter.courseId = courseId;

    const assignments = await Assignment.find(filter)
      .populate("courseId", "courseCode title semester")
      .populate("submissions.studentId", "name rollOrEmpId")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, assignments });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Nayi Assignment create karne ke liye
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const parsed = assignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const newAssignment = await Assignment.create({
      ...parsed.data,
      deadline: new Date(parsed.data.deadline),
    });

    return NextResponse.json({
      success: true,
      message: "Assignment published successfully!",
      assignment: newAssignment,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Assignment delete karne ke liye
export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    await Assignment.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Assignment deleted" });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}