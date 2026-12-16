"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/fetcher";
import { Button } from "@/components/ui/button";

export default function TeacherLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: meData } = useQuery({
    queryKey: ["auth-me"],
    queryFn: () => apiFetch("/api/auth/me"),
  });

  const teacher = meData?.user;

  const navItems = [
    { label: "Attendance", href: "/teacher" },
    { label: "Assignments", href: "/teacher/assignments" },
    { label: "Results / Marks", href: "/teacher/results" },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Left Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 border-b border-slate-800">
            <span className="text-xl font-bold text-emerald-400 tracking-tight">
              UniNest Faculty
            </span>
            <p className="text-xs text-slate-400 mt-0.5">Teacher Portal</p>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Teacher Profile & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="px-2">
            <p className="text-sm font-semibold text-white truncate">
              Prof. {teacher?.name || "Faculty"}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {teacher?.email || ""}
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 overflow-x-hidden">{children}</div>
    </div>
  );
}