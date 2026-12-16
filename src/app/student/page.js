"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StudentDashboardPage() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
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

  const menuItems = [
    { id: "all", label: "Overview (All)" },
    { id: "courses", label: "My Courses" },
    { id: "fees", label: "Fee Challans" },
    { id: "notices", label: "Announcements" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <p className="text-slate-600 font-medium">Loading Student Portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow">
        <div>
          <h1 className="text-lg font-bold text-indigo-400 leading-tight">
            UniNest Student
          </h1>
          <p className="text-xs text-slate-400">
            {user?.name} • {user?.rollOrEmpId}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm font-medium active:scale-95 transition"
        >
          {menuOpen ? "✕ Close" : "☰ Menu"}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      {/* Responsive Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#0F172A] text-white flex flex-col justify-between p-5 transform transition-transform duration-200 ease-in-out ${
          menuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          <div className="mb-8 hidden md:block">
            <h1 className="text-2xl font-bold text-indigo-400">
              UniNest Student
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {user?.name} ({user?.rollOrEmpId})
            </p>
          </div>

          <nav className="space-y-2 mt-4 md:mt-0">
            {menuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activeTab === item.id
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full mt-6 px-4 py-2.5 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white text-sm font-medium transition text-left"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full min-w-0 max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6 overflow-x-hidden">
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">
              Student Name
            </p>
            <p className="text-base font-bold text-slate-800 mt-0.5">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 break-all">{user?.email}</p>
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

        {/* Courses */}
        {(activeTab === "all" || activeTab === "courses") && (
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
        )}

        {/* Fees */}
        {(activeTab === "all" || activeTab === "fees") && (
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
        )}

        {/* Announcements */}
        {(activeTab === "all" || activeTab === "notices") && (
          <div className="bg-white rounded-xl shadow p-4 sm:p-6 space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              University Announcements ({announcements.length})
            </h2>
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-500">
                No announcements right now.
              </p>
            ) : (
              announcements.map((item) => (
                <div
                  key={item._id}
                  className="p-3.5 border border-slate-200 rounded-lg bg-slate-50"
                >
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base break-words">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 break-words">
                    {item.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}