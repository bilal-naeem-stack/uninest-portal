import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Fee from "@/models/Fee";
import "@/models/User";

const feeSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  challanNo: z.string().min(3, "Challan number is required"),
  semester: z.coerce.number().min(1).max(8),
  amount: z.coerce.number().min(100, "Amount must be at least 100"),
  dueDate: z.string().min(1, "Due date is required"),
});

// Tamam challans ya specific student ke challans fetch karne ke liye
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");

    const filter = studentId ? { studentId } : {};
    const fees = await Fee.find(filter)
      .populate("studentId", "name rollOrEmpId department semester")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, fees });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Naya Fee Challan generate karne ke liye
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const parsed = feeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const exists = await Fee.findOne({
      challanNo: parsed.data.challanNo.toUpperCase().trim(),
    });
    if (exists) {
      return NextResponse.json(
        { success: false, message: "Challan number already exists" },
        { status: 400 }
      );
    }

    const newFee = await Fee.create({
      ...parsed.data,
      challanNo: parsed.data.challanNo.toUpperCase().trim(),
      dueDate: new Date(parsed.data.dueDate),
      status: "Unpaid",
    });

    return NextResponse.json({
      success: true,
      message: "Fee Challan generated successfully!",
      fee: newFee,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Challan status ko Paid / Unpaid update karne ke liye
export async function PATCH(request) {
  try {
    await connectDB();
    const { id, status } = await request.json();

    const updated = await Fee.findByIdAndUpdate(
      id,
      {
        status,
        paidAt: status === "Paid" ? new Date() : null,
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      message: `Challan marked as ${status}`,
      fee: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}