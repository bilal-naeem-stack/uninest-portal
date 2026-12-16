import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// Tamam users ya specific role (student/teacher) fetch karne ke liye
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");

    const filter = role ? { role } : { role: { $ne: "admin" } };
    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// Naya Student ya Teacher add karne ke liye
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { name, email, password, role, rollOrEmpId, department, semester, phone } = body;

    if (!name || !email || !password || !role || !rollOrEmpId) {
      return NextResponse.json(
        { success: false, message: "All required fields must be filled" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { rollOrEmpId: rollOrEmpId.trim() }],
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email or Roll No / Emp ID already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      rollOrEmpId: rollOrEmpId.trim(),
      department: department || "Computer Science",
      semester: role === "student" ? Number(semester || 1) : 0,
      phone: phone || "",
    });

    return NextResponse.json({
      success: true,
      message: `${role === "teacher" ? "Teacher" : "Student"} added successfully!`,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        rollOrEmpId: newUser.rollOrEmpId,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// User delete karne ke liye
export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    await User.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}