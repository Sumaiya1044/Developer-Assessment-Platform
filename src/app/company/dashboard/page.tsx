
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "../../../store/authStore";
import DashboardGuard from "../../../components/DashboardGuard";
import { getAuthRole } from "../../../../lib/auth";

export default function CompanyDashboard() {
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.logout);
  const [confirm, setConfirm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(getAuthRole() === "ADMIN");
  }, []);

  function handleLogout() {
    clearAuth();
    router.replace("/login");
  }

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white">
        <header className="flex flex-wrap justify-between items-center gap-4 bg-[#111a2d] p-4 sm:p-6 border-b border-white/10">
          {isAdmin && (
            <Link href="/admin/dashboard" className="mr-4 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500">
              ← Back to Admin
            </Link>
          )}

          <h1 className="text-2xl font-bold text-cyan-400">
            DevAssess Company
          </h1>

          <button
            onClick={() => setConfirm(true)}
            className="bg-red-600 px-5 py-2 rounded-lg"
          >
            Logout
          </button>
        </header>

        <section className="p-4 sm:p-6 md:p-8">
          <h2 className="text-3xl font-bold">Company Dashboard</h2>
          <p className="text-slate-400 mt-2">
            Welcome to your company workspace!
          </p>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 mt-8">
            {[
              "Create Assessment",
              "Manage Questions",
              "Publish Assessment",
              "Invite Candidates",
              "View Results",
              "Cheating Activities",
            ].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
              >
                {item === "Cheating Activities" ? (
                  <Link href="/company/cheating-activities" className="block">
                    <h3 className="text-lg font-semibold">{item}</h3>
                    <p className="text-slate-400 mt-2">
                      Review candidate tab-switch activity logs.
                    </p>
                  </Link>
                ) : item === "View Results" ? (
                  <Link href="/company/results" className="block">
                    <h3 className="text-lg font-semibold">{item}</h3>
                    <p className="text-slate-400 mt-2">
                      View candidate assessment results.
                    </p>
                  </Link>
                ) : (
                  <Link
                    href={
                      item === "Create Assessment"
                        ? "/company/assessments/create"
                        : item === "Manage Questions"
                        ? "/company/assessments/manage-questions"
                        : item === "Publish Assessment"
                        ? "/company/assessments/publish"
                        : "/company/assessments/invite"
                    }
                    className="block"
                  >
                    <h3 className="text-lg font-semibold">{item}</h3>
                    <p className="text-slate-400 mt-2">
                      Manage your {item.toLowerCase()}.
                    </p>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>

        {confirm && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/70 p-5">
            <div className="bg-[#111a2d] border border-white/10 rounded-2xl p-7 text-center w-full max-w-sm">
              <h3 className="text-xl font-bold">Confirm Logout</h3>

              <p className="text-slate-400 mt-3">
                Are you sure you want to logout?
              </p>

              <div className="flex justify-center gap-3 mt-6">
                <button
                  onClick={() => setConfirm(false)}
                  className="bg-slate-600 px-5 py-2 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  onClick={handleLogout}
                  className="bg-red-600 px-5 py-2 rounded-lg"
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
