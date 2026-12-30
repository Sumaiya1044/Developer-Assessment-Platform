"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../components/DashboardGuard";
import { useAuthStore } from "../../../store/authStore";

export default function AdminDashboard() {
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.logout);
  const [confirm, setConfirm] = useState(false);

  function handleLogout() {
    clearAuth();
    router.replace("/login");
  }

  const dashboardLinks = [
    { name: "Admin Dashboard", path: "/admin/dashboard" },
    { name: "Company Dashboard", path: "/company/dashboard" },
    { name: "Candidate Dashboard", path: "/candidate/dashboard" },
  ];

  const features = [
    { name: "Users", path: "/admin/users" },
    { name: "Companies", path: "/admin/companies" },
    { name: "Assessments", path: "/admin/assessments" },
    { name: "Reports", path: "/admin/reports" },
  ];

  return (
    <DashboardGuard allowedRole="ADMIN">
      <main className="min-h-screen bg-[#080d19] text-white">
        <header className="flex flex-wrap justify-between items-center gap-4 bg-[#111a2d] p-6 border-b border-white/10">
          <h1 className="text-2xl font-bold text-blue-400">
            DevAssess Admin
          </h1>

          <button
            onClick={() => setConfirm(true)}
            className="bg-red-600 px-5 py-2 rounded-lg hover:bg-red-500"
          >
            Logout
          </button>
        </header>

        <nav className="flex flex-wrap gap-3 p-6 border-b border-white/10">
          {dashboardLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className="rounded-lg bg-blue-600 px-5 py-3 hover:bg-blue-500"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <section className="p-4 sm:p-6 md:p-8">
          <h2 className="text-3xl font-bold">Admin Dashboard</h2>

          <p className="text-slate-400 mt-2">
            Welcome, Administrator!
          </p>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 mt-8">
            {features.map((item) => (
              <Link
                key={item.name}
                href={item.path}
                className="rounded-xl border border-white/10 bg-[#111a2d] p-6 hover:border-blue-500 hover:bg-[#17233b] transition"
              >
                <h3 className="text-xl font-semibold">
                  {item.name}
                </h3>

                <p className="text-slate-400 mt-2">
                  Manage {item.name.toLowerCase()}
                </p>

                <p className="text-blue-400 mt-4 text-sm">
                  Open Management →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {confirm && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/70 p-5">
            <div className="bg-[#111a2d] border border-white/10 rounded-2xl p-7 text-center w-full max-w-sm">
              <h3 className="text-xl font-bold">
                Confirm Logout
              </h3>

              <p className="text-slate-400 mt-3">
                Are you sure you want to logout?
              </p>

              <div className="flex justify-center gap-3 mt-6">
                <button
                  onClick={() => setConfirm(false)}
                  className="bg-slate-600 px-5 py-2 rounded-lg hover:bg-slate-500"
                >
                  Cancel
                </button>

                <button
                  onClick={handleLogout}
                  className="bg-red-600 px-5 py-2 rounded-lg hover:bg-red-500"
                >
                  Yes, Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </DashboardGuard>
  );
}