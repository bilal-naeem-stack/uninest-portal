import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Result from "@/models/Result";
import "@/models/User";
import "@/models/Course";

// Grade & GPA calculation helper (Pakistani University 4.0 Scale)
function calculateGradeAndGPA(total) {
  if (total >= 85) return { grade: "A+", gpa: 4.0 };
  if (total >= 80) return { grade: "A", gpa: 3.7 };
  if (total >= 75) return { grade: "B+", gpa: 3.3 };
  if (total >= 70) return { grade: "B", gpa: 3.0 };
  if (total >= 65) return { grade: "C+", gpa: 2.7 };
  if (total >= 60) return { grade: "C", gpa: 2.3 };
  if (total >= 55) return { grade: "D+", gpa: 2.0 };
  if (total >= 50) return { grade: "D", gpa: 1.7 };
  return { grade: "F", gpa: 0.0 };
}

const resultItemSchema = z.object({
  studentId: z.string().min(1),
  sessional: z.coerce.number().min(0).max(20),
  midTerm: z.coerce.number().min(0).max(30),
  finalTerm: z.coerce.number().min(0).max(50),
});

const bulkResultSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
  semester: z.coerce.number().min(1).max(8),
  results: z.array(resultItemSchema),
});

// Results fetch karne ke liye (Course ya Student ke hisab se)
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const studentId = searchParams.get("studentId");

    let filter = {};
    if (courseId) filter.courseId = courseId;
    if (studentId) filter.studentId = studentId;

    const results = await Result.find(filter)
      .populate("studentId", "name rollOrEmpId")
      .populate("courseId", "courseCode title creditHours semester")
      .sort({ semester: 1 });

    return NextResponse.json({ success: true, results });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Course ke tamam students ke marks bulk save/update karne ke liye
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const parsed = bulkResultSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { courseId, semester, results } = parsed.data;

    // Har student ka total, grade, aur GPA calculate kar ke upsert karein
    const operations = results.map((item) => {
      const totalMarks = item.sessional + item.midTerm + item.finalTerm;
      const { grade, gpa } = calculateGradeAndGPA(totalMarks);

      return {
        updateOne: {
          filter: { studentId: item.studentId, courseId },
          update: {
            $set: {
              studentId: item.studentId,
              courseId,
              semester,
              sessional: item.sessional,
              midTerm: item.midTerm,
              finalTerm: item.finalTerm,
              totalMarks,
              grade,
              gpa,
            },
          },
          upsert: true,
        },
      };
    });

    if (operations.length > 0) {
      await Result.bulkWrite(operations);
    }

    return NextResponse.json({
      success: true,
      message: "Marks & GPA saved successfully!",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}