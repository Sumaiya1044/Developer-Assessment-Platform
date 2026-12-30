
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

interface Overview {
  totalAssessments: number;
  draftAssessments: number;
  publishedAssessments: number;
  totalAttempts: number;
  notStartedAttempts: number;
  inProgressAttempts: number;
  submittedAttempts: number;
  expiredAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
  passRate: number;
}

interface AssessmentReport {
  assessmentId: number;
  title: string;
  status: string;
  totalAttempts: number;
  submittedAttempts: number;
  passed: number;
  failed: number;
  passRate: number;
}

interface ReportData {
  overview: Overview;
  assessmentReports: AssessmentReport[];
}

export default function AdminReportsPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login as Admin.");
      }

      const response = await fetch(
        `${API_URL}/attempts/admin/reports`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load reports");
      }

      setReport(data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const overview = report?.overview;

  const statCards = [
    {
      label: "Total Assessments",
      value: overview?.totalAssessments ?? 0,
      detail: `${overview?.publishedAssessments ?? 0} Published`,
      color: "text-blue-400",
    },
    {
      label: "Draft Assessments",
      value: overview?.draftAssessments ?? 0,
      detail: "Not published yet",
      color: "text-yellow-400",
    },
    {
      label: "Total Attempts",
      value: overview?.totalAttempts ?? 0,
      detail: `${overview?.submittedAttempts ?? 0} Submitted`,
      color: "text-purple-400",
    },
    {
      label: "In Progress",
      value: overview?.inProgressAttempts ?? 0,
      detail: `${overview?.notStartedAttempts ?? 0} Not Started`,
      color: "text-cyan-400",
    },
    {
      label: "Passed",
      value: overview?.passedAttempts ?? 0,
      detail: "Evaluated attempts",
      color: "text-green-400",
    },
    {
      label: "Failed",
      value: overview?.failedAttempts ?? 0,
      detail: `${overview?.expiredAttempts ?? 0} Expired`,
      color: "text-red-400",
    },
  ];

  return (
    <DashboardGuard allowedRole="ADMIN">
      <main className="min-h-screen bg-[#080d19] text-white">
        <header className="border-b border-white/10 bg-[#111a2d] px-6 py-5">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div>
              <Link
                href="/admin/dashboard"
                className="text-sm text-slate-400 hover:text-blue-400"
              >
                ← Admin Dashboard
              </Link>
              <h1 className="mt-2 text-2xl font-bold text-blue-400">
                Reports & Analytics
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Overall platform performance and assessment reports
              </p>
            </div>

            <button
              onClick={fetchReports}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh Reports"}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8">
          {loading && (
            <div className="py-20 text-center text-slate-400">
              Loading reports...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
              <p className="font-medium text-red-400">{error}</p>
              <button
                onClick={fetchReports}
                className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && report && (
            <>
              <section>
                <h2 className="mb-5 text-lg font-semibold">
                  Platform Overview
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {statCards.map((card) => (
                    <div
                      key={card.label}
                      className="rounded-xl border border-white/10 bg-[#111a2d] p-5"
                    >
                      <p className="text-sm text-slate-400">
                        {card.label}
                      </p>
                      <p className={`mt-3 text-3xl font-bold ${card.color}`}>
                        {card.value}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {card.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-8 rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6">
                <h2 className="text-lg font-semibold">
                  Overall Pass Rate
                </h2>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-4xl font-bold text-green-400">
                    {overview?.passRate ?? 0}%
                  </span>
                  <span className="text-sm text-slate-400">
                    Based on evaluated results
                  </span>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, overview?.passRate ?? 0),
                      )}%`,
                    }}
                  />
                </div>
              </section>

              <section className="mt-8">
                <h2 className="mb-5 text-lg font-semibold">
                  Assessment-wise Reports
                </h2>

                <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111a2d]">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="border-b border-white/10 bg-white/5 text-slate-400">
                      <tr>
                        <th className="px-5 py-4">Assessment</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Total Attempts</th>
                        <th className="px-5 py-4">Submitted</th>
                        <th className="px-5 py-4">Passed</th>
                        <th className="px-5 py-4">Failed</th>
                        <th className="px-5 py-4">Pass Rate</th>
                      </tr>
                    </thead>

                    <tbody>
                      {report.assessmentReports.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-10 text-center text-slate-400"
                          >
                            No assessment reports available.
                          </td>
                        </tr>
                      ) : (
                        report.assessmentReports.map((item) => (
                          <tr
                            key={item.assessmentId}
                            className="border-b border-white/5 hover:bg-white/5"
                          >
                            <td className="px-5 py-4 font-medium">
                              {item.title}
                              <p className="mt-1 text-xs text-slate-500">
                                ID: {item.assessmentId}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs ${
                                  item.status === "PUBLISHED"
                                    ? "bg-green-500/10 text-green-400"
                                    : "bg-yellow-500/10 text-yellow-400"
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              {item.totalAttempts}
                            </td>
                            <td className="px-5 py-4">
                              {item.submittedAttempts}
                            </td>
                            <td className="px-5 py-4 text-green-400">
                              {item.passed}
                            </td>
                            <td className="px-5 py-4 text-red-400">
                              {item.failed}
                            </td>
                            <td className="px-5 py-4 font-semibold">
                              {item.passRate}%
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </DashboardGuard>
  );
}
