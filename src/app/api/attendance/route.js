import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Attendance from "@/models/Attendance";
import "@/models/User";
import "@/models/Course";

// Attendance fetch karne ke liye (Course + Date ya Student ID ke hisab se)
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const date = searchParams.get("date");
    const studentId = searchParams.get("studentId");

    // 1. Agar Teacher kisi course aur date ki attendance check kar raha hai
    if (courseId && date) {
      const sheet = await Attendance.findOne({ courseId, date }).populate(
        "records.studentId",
        "name rollOrEmpId"
      );
      return NextResponse.json({ success: true, attendance: sheet });
    }

    // 2. Agar Student Mobile App apne attendance records dekh raha hai
    if (studentId) {
      const sheets = await Attendance.find({ "records.studentId": studentId })
        .populate("courseId", "courseCode title")
        .sort({ date: -1 });
      return NextResponse.json({ success: true, sheets });
    }

    return NextResponse.json(
      { success: false, message: "Provide courseId & date, or studentId" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Attendance save ya update karne ke liye (Upsert)
export async function POST(request) {
  try {
    await connectDB();
    const { courseId, date, records } = await request.json();

    if (!courseId || !date || !Array.isArray(records)) {
      return NextResponse.json(
        { success: false, message: "Course, date, and records are required" },
        { status: 400 }
      );
    }

    const saved = await Attendance.findOneAndUpdate(
      { courseId, date },
      { courseId, date, records },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: `Attendance saved for ${date}!`,
      attendance: saved,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}