import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    await connectDB();

    // Check karein ke pehle se admin mojood to nahi
    const existingAdmin = await User.findOne({ email: "admin@uninest.edu.pk" });
    if (existingAdmin) {
      return NextResponse.json({
        success: true,
        message: "Admin already exists! Email: admin@uninest.edu.pk | Pass: admin123",
      });
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    await User.create({
      name: "Super Admin",
      email: "admin@uninest.edu.pk",
      password: hashedPassword,
      role: "admin",
      rollOrEmpId: "ADM-001",
      department: "Administration",
    });

    return NextResponse.json({
      success: true,
      message: "Admin created successfully! Login with admin@uninest.edu.pk / admin123",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}