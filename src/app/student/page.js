"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StudentDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [fees, setFees] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudentData = async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();

        if (!meData.success || meData.user?.role !== "student") {
          router.push("/");
          return;
        }

        const currentUser = meData.user;
        setUser(currentUser);

        const [coursesRes, feesRes, annRes] = await Promise.all([
          fetch("/api/courses"),
          fetch("/api/fees"),
          fetch("/api/announcements"),
        ]);

        const [coursesData, feesData, annData] = await Promise.all([
          coursesRes.json(),
          feesRes.json(),
          annRes.json(),
        ]);

        if (coursesData.success) {
          const enrolled = coursesData.courses.filter((c) =>
            c.students?.some(
              (s) => (typeof s === "string" ? s : s._id) === currentUser.id
            )
          );
          setCourses(enrolled);
        }

        if (feesData.success) {
          const myFees = feesData.fees.filter(
            (f) =>
              (typeof f.studentId === "string"
                ? f.studentId
                : f.studentId?._id) === currentUser.id
          );
          setFees(myFees);
        }

        if (annData.success) {
          const visible = annData.announcements.filter(
            (a) => a.targetRole === "all" || a.targetRole === "student"
          );
          setAnnouncements(visible);
        }
      } catch (err) {
        console.error("Failed to load student dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadStudentData();
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <p className="text-slate-600 font-medium">Loading Student Portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Navbar */}
      <header className="bg-[#0F172A] text-white px-4 sm:px-6 py-4 sticky top-0 z-20 shadow">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-indigo-400">
              UniNest Student
            </h1>
            <p className="text-xs text-slate-400">
              {user?.name} • {user?.rollOrEmpId}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
        {/* Profile Summary Card */}
        <div className="bg-white rounded-xl shadow p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">
              Student Name
            </p>
            <p className="text-base font-bold text-slate-800 mt-0.5">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">
              Roll Number
            </p>
            <p className="text-base font-bold text-indigo-600 mt-0.5">
              {user?.rollOrEmpId}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">
              Department &amp; Semester
            </p>
            <p className="text-base font-bold text-slate-800 mt-0.5">
              {user?.department || "Computer Science"} • Sem{" "}
              {user?.semester || 1}
            </p>
          </div>
        </div>

        {/* Enrolled Courses */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              My Enrolled Courses ({courses.length})
            </h2>
          </div>
          {courses.length === 0 ? (
            <p className="p-4 sm:p-6 text-sm text-slate-500">
              You are not enrolled in any courses yet.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[540px] text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Course Title</th>
                    <th className="py-3 px-4">Instructor</th>
                    <th className="py-3 px-4">Credits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {courses.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-indigo-600 whitespace-nowrap">
                        {c.courseCode}
                      </td>
                      <td className="py-3 px-4 font-medium">{c.title}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {c.teacherId?.name || "TBA"}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {c.creditHours} Cr
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Fee Challans */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              My Fee Challans ({fees.length})
            </h2>
          </div>
          {fees.length === 0 ? (
            <p className="p-4 sm:p-6 text-sm text-slate-500">
              No fee challans generated yet.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[540px] text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                    <th className="py-3 px-4">Challan #</th>
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {fees.map((f) => (
                    <tr key={f._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-indigo-600 whitespace-nowrap">
                        {f.challanNo}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        Sem {f.semester}
                      </td>
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        Rs. {f.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {new Date(f.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            f.status === "Paid"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-xl shadow p-4 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            University Announcements ({announcements.length})
          </h2>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500">No announcements right now.</p>
          ) : (
            announcements.map((item) => (
              <div
                key={item._id}
                className="p-3.5 border border-slate-200 rounded-lg bg-slate-50"
              >
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">{item.message}</p>
                <p className="text-xs text-slate-400 mt-2">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}