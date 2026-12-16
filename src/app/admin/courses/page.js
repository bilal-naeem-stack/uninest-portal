"use client";

import { useState, useEffect } from "react";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    courseCode: "",
    title: "",
    creditHours: 3,
    department: "Computer Science",
    semester: 1,
    teacherId: "",
  });

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrolledIds, setEnrolledIds] = useState([]);

  const fetchData = async () => {
    try {
      const [cRes, tRes, sRes] = await Promise.all([
        fetch("/api/courses"),
        fetch("/api/users?role=teacher"),
        fetch("/api/users?role=student"),
      ]);

      const [cData, tData, sData] = await Promise.all([
        cRes.json(),
        tRes.json(),
        sRes.json(),
      ]);

      if (cData.success) setCourses(cData.courses);
      if (tData.success) setTeachers(tData.users);
      if (sData.success) setStudents(sData.users);
    } catch (err) {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: data.message });
        setFormData({
          courseCode: "",
          title: "",
          creditHours: 3,
          department: "Computer Science",
          semester: 1,
          teacherId: "",
        });
        fetchData();
      } else {
        setMessage({ type: "error", text: data.message });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Error creating course" });
    }
  };

  const openEnrollModal = (course) => {
    setSelectedCourse(course);
    setEnrolledIds(course.students.map((s) => s._id));
  };

  const toggleStudent = (studentId) => {
    setEnrolledIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const saveEnrollment = async () => {
    try {
      const res = await fetch("/api/courses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourse._id,
          studentIds: enrolledIds,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedCourse(null);
        fetchData();
      }
    } catch (err) {
      alert("Error updating enrollment");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this course?")) return;
    await fetch(`/api/courses?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  return (
    <main className="w-full max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
      {/* Create Course Form */}
      <div className="bg-white rounded-xl shadow p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4">
          Create New Course &amp; Assign Teacher
        </h2>

        {message.text && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <form
          onSubmit={handleCreateCourse}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Course Code
            </label>
            <input
              type="text"
              required
              placeholder="e.g. CS-301"
              value={formData.courseCode}
              onChange={(e) =>
                setFormData({ ...formData, courseCode: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Course Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Database Systems"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Assign Teacher
            </label>
            <select
              value={formData.teacherId}
              onChange={(e) =>
                setFormData({ ...formData, teacherId: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm bg-white"
            >
              <option value="">-- Select Teacher --</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.rollOrEmpId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Semester
            </label>
            <select
              value={formData.semester}
              onChange={(e) =>
                setFormData({ ...formData, semester: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Credit Hours
            </label>
            <input
              type="number"
              min="1"
              max="4"
              value={formData.creditHours}
              onChange={(e) =>
                setFormData({ ...formData, creditHours: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Department
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
            >
              Create Course
            </button>
          </div>
        </form>
      </div>

      {/* Courses List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            All Courses ({courses.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-4 sm:p-6 text-sm text-slate-500">
            Loading courses...
          </p>
        ) : courses.length === 0 ? (
          <p className="p-4 sm:p-6 text-sm text-slate-500">
            No courses created yet.
          </p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Teacher</th>
                  <th className="py-3 px-4">Sem / Cr</th>
                  <th className="py-3 px-4">Enrolled</th>
                  <th className="py-3 px-4 text-right">Actions</th>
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
                      {c.teacherId ? c.teacherId.name : "Unassigned"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      Sem {c.semester} • {c.creditHours} Cr
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-xs font-semibold">
                        {c.students.length} Students
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        onClick={() => openEnrollModal(c)}
                        className="text-indigo-600 hover:underline text-xs font-semibold"
                      >
                        Enroll
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="text-red-600 hover:underline text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enroll Students Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-5 sm:p-6 shadow-2xl">
            <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1">
              Enroll Students — {selectedCourse.courseCode}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {selectedCourse.title}
            </p>

            <div className="max-h-60 overflow-y-auto divide-y border rounded-lg mb-4">
              {students.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  No students found in system.
                </p>
              ) : (
                students.map((st) => (
                  <label
                    key={st._id}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {st.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {st.rollOrEmpId} • Sem {st.semester}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={enrolledIds.includes(st._id)}
                      onChange={() => toggleStudent(st._id)}
                      className="h-4 w-4 text-indigo-600 rounded"
                    />
                  </label>
                ))
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedCourse(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={saveEnrollment}
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg"
              >
                Save Enrollment
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}