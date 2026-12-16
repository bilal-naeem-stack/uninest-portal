"use client";

import { useState, useEffect } from "react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    role: "student",
    name: "",
    rollOrEmpId: "",
    email: "",
    password: "",
    department: "Computer Science",
    semester: 1,
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        setMessage({
          type: "success",
          text: data.message || "User created successfully!",
        });
        setFormData({
          role: "student",
          name: "",
          rollOrEmpId: "",
          email: "",
          password: "",
          department: "Computer Science",
          semester: 1,
        });
        fetchUsers();
      } else {
        setMessage({
          type: "error",
          text: data.message || "Failed to create user",
        });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Server error. Please try again." });
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await fetch(`/api/users?id=${id}`, { method: "DELETE" });
      fetchUsers();
    } catch (err) {
      alert("Error deleting user");
    }
  };

  const nonAdminUsers = users.filter((u) => u.role !== "admin");

  return (
    <main className="w-full max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
      {/* Add New Student or Teacher Card */}
      <div className="bg-white rounded-xl shadow p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4">
          Add New Student or Teacher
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
          onSubmit={handleCreateUser}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm bg-white"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ali Raza"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {formData.role === "student" ? "Roll Number" : "Employee ID"}
            </label>
            <input
              type="text"
              required
              placeholder={
                formData.role === "student" ? "e.g. BSCS-23-01" : "e.g. EMP-101"
              }
              value={formData.rollOrEmpId}
              onChange={(e) =>
                setFormData({ ...formData, rollOrEmpId: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="user@uninest.edu.pk"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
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
              required
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 text-sm"
            />
          </div>

          {formData.role === "student" && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Semester
              </label>
              <select
                value={formData.semester}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    semester: Number(e.target.value),
                  })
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
          )}

          <div className="md:col-span-3 flex justify-end pt-1">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition"
            >
              Create {formData.role === "student" ? "Student" : "Teacher"}
            </button>
          </div>
        </form>
      </div>

      {/* Users List Card */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            Registered Students &amp; Teachers ({nonAdminUsers.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-4 sm:p-6 text-sm text-slate-500">Loading users...</p>
        ) : nonAdminUsers.length === 0 ? (
          <p className="p-4 sm:p-6 text-sm text-slate-500">
            No teachers or students added yet.
          </p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b">
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">ID / Roll #</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Dept / Sem</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                {nonAdminUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                          u.role === "teacher"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-indigo-100 text-indigo-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      {u.rollOrEmpId}
                    </td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">
                      {u.name}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{u.email}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {u.department}
                      {u.role === "student" ? ` • Sem ${u.semester}` : ""}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteUser(u._id)}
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
    </main>
  );
}