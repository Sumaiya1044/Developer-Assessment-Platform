"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";
import { useAuthStore } from "../../../store/authStore";
import { getAuthRole } from "../../../../lib/auth";

export default function CandidateDashboard() {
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
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white">
        <header className="flex flex-wrap justify-between items-center gap-4 bg-[#111a2d] p-4 sm:p-6 border-b border-white/10">
          {isAdmin && (
            <Link href="/admin/dashboard" className="mr-4 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-500">
              ← Back to Admin
            </Link>
          )}
          <h1 className="text-2xl font-bold text-green-400">
            DevAssess Candidate
          </h1>

          <button
            onClick={() => setConfirm(true)}
            className="bg-red-600 px-5 py-2 rounded-lg"
          >
            Logout
          </button>
        </header>

        <section className="p-4 sm:p-6 md:p-8">
          <h2 className="text-3xl font-bold">Candidate Dashboard</h2>
          <p className="text-slate-400 mt-2">
            Welcome! Ready to test your skills?
          </p>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 mt-8">
            {[
              "Available Assessments",
              "My Invitations",
              "My Submissions",
              "My Results",
            ].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
              >
                <h3 className="text-xl font-semibold">{item === "My Invitations" ? <Link href="/candidate/invitations" className="hover:text-cyan-400">{item}</Link> : item === "Available Assessments" ? <Link href="/candidate/available-assessments" className="hover:text-cyan-400">{item}</Link> : item === "My Results" ? <Link href="/candidate/results" className="hover:text-cyan-400">{item}</Link> : item === "My Submissions" ? <Link href="/candidate/submissions" className="hover:text-cyan-400">{item}</Link> : item}</h3>
                <p className="text-slate-400 mt-2">
                  View your {item.toLowerCase()}.
                </p>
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
