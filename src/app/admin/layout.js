"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: "Users Management", href: "/admin" },
    { name: "Courses & Enrollment", href: "/admin/courses" },
    { name: "Fee Challans", href: "/admin/fees" },
    { name: "Announcements", href: "/admin/announcements" },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header with Hamburger Button */}
      <header className="md:hidden bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow">
        <div>
          <h1 className="text-lg font-bold text-indigo-400 leading-tight">
            UniNest Admin
          </h1>
          <p className="text-xs text-slate-400">Management Portal</p>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm font-medium active:scale-95 transition"
        >
          {menuOpen ? "✕ Close" : "☰ Menu"}
        </button>
      </header>

      {/* Mobile Dark Backdrop */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      {/* Responsive Sidebar Drawer */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#0F172A] text-white flex flex-col justify-between p-5 transform transition-transform duration-200 ease-in-out ${
          menuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          <div className="mb-8 hidden md:block">
            <h1 className="text-2xl font-bold text-indigo-400">
              UniNest Admin
            </h1>
            <p className="text-xs text-slate-400 mt-1">Management Portal</p>
          </div>

          <nav className="space-y-2 mt-4 md:mt-0">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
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

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}