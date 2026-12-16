import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Course from "@/models/Course";
import "@/models/User"; // Populate ke liye zaroori hai

// Tamam courses fetch karne ke liye
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get("teacherId");
    const studentId = searchParams.get("studentId");

    let filter = {};
    if (teacherId) filter.teacherId = teacherId;
    if (studentId) filter.students = studentId;

    const courses = await Course.find(filter)
      .populate("teacherId", "name email rollOrEmpId")
      .populate("students", "name email rollOrEmpId semester")
      .sort({ semester: 1, courseCode: 1 });

    return NextResponse.json({ success: true, courses });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Naya Course create karne ke liye
export async function POST(request) {
  try {
    await connectDB();
    const { courseCode, title, creditHours, department, semester, teacherId } =
      await request.json();

    if (!courseCode || !title || !semester) {
      return NextResponse.json(
        { success: false, message: "Course code, title, and semester are required" },
        { status: 400 }
      );
    }

    const exists = await Course.findOne({ courseCode: courseCode.toUpperCase().trim() });
    if (exists) {
      return NextResponse.json(
        { success: false, message: "Course code already exists" },
        { status: 400 }
      );
    }

    const newCourse = await Course.create({
      courseCode: courseCode.toUpperCase().trim(),
      title: title.trim(),
      creditHours: Number(creditHours || 3),
      department: department || "Computer Science",
      semester: Number(semester),
      teacherId: teacherId || null,
      students: [],
    });

    return NextResponse.json({
      success: true,
      message: "Course created successfully!",
      course: newCourse,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Course mein Students enroll karne ke liye
export async function PUT(request) {
  try {
    await connectDB();
    const { courseId, studentIds } = await request.json();

    if (!courseId || !Array.isArray(studentIds)) {
      return NextResponse.json(
        { success: false, message: "Course ID and student list are required" },
        { status: 400 }
      );
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { students: studentIds },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      message: "Enrolled students updated!",
      course: updatedCourse,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Course delete karne ke liye
export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    await Course.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Course deleted" });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}