"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TeacherAttendancePage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();

        if (!meData.success || meData.user.role !== "teacher") {
          router.push("/");
          return;
        }

        const cRes = await fetch(`/api/courses?teacherId=${meData.user.id}`);
        const cData = await cRes.json();

        if (cData.success && cData.courses.length > 0) {
          setCourses(cData.courses);
          setSelectedCourseId(cData.courses[0]._id);
        }
      } catch (err) {
        console.error("Failed to load teacher portal");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router]);

  useEffect(() => {
    if (!selectedCourseId || !date) return;

    const loadAttendance = async () => {
      setMessage({ type: "", text: "" });
      const course = courses.find((c) => c._id === selectedCourseId);
      if (!course) return;

      try {
        const res = await fetch(
          `/api/attendance?courseId=${selectedCourseId}&date=${date}`
        );
        const data = await res.json();

        if (data.success && data.attendance) {
          const existingMap = {};
          data.attendance.records.forEach((r) => {
            const stId = r.studentId?._id || r.studentId;
            existingMap[stId] = r.status;
          });

          setRecords(
            course.students.map((st) => ({
              studentId: st._id,
              name: st.name,
              rollOrEmpId: st.rollOrEmpId,
              status: existingMap[st._id] || "Present",
            }))
          );
        } else {
          setRecords(
            course.students.map((st) => ({
              studentId: st._id,
              name: st.name,
              rollOrEmpId: st.rollOrEmpId,
              status: "Present",
            }))
          );
        }
      } catch (err) {
        console.error("Error loading attendance");
      }
    };

    loadAttendance();
  }, [selectedCourseId, date, courses]);

  const handleStatusChange = (studentId, newStatus) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.studentId === studentId ? { ...r, status: newStatus } : r
      )
    );
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const payload = {
        courseId: selectedCourseId,
        date,
        records: records.map((r) => ({
          studentId: r.studentId,
          status: r.status,
        })),
      };

      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to save attendance" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Loading Teacher Portal...</div>;
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      {courses.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <h2 className="text-lg font-bold text-slate-800">
            No Courses Assigned Yet
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Ask the Admin to assign a course to your account first.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Select Assigned Course
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.courseCode} — {c.title} (Sem {c.semester})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Attendance Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">
                Mark Attendance ({records.length} Students)
              </h2>
              <button
                onClick={handleSaveAttendance}
                disabled={saving || records.length === 0}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>

            {message.text && (
              <div
                className={`m-4 p-3 rounded-lg text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {message.text}
              </div>
            )}

            {records.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No students enrolled in this course yet.
              </p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {records.map((rec) => (
                    <tr key={rec.studentId} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold">
                        {rec.rollOrEmpId}
                      </td>
                      <td className="py-3 px-4">{rec.name}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {["Present", "Absent", "Leave"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleStatusChange(rec.studentId, st)
                            }
                            className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                              rec.status === st
                                ? st === "Present"
                                  ? "bg-emerald-600 text-white"
                                  : st === "Absent"
                                  ? "bg-red-600 text-white"
                                  : "bg-amber-500 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </main>
  );
}