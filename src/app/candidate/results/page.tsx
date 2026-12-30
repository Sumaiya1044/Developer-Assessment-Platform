
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

interface ResultItem {
  attemptId: number;
  assessmentId: number;
  assessmentTitle: string;
  attemptNumber: number;
  status: string;
  startedAt: string | null;
  expiresAt: string | null;
  submittedAt: string | null;
  score: number | null;
  result: {
    totalScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
  } | null;
  writtenSubmissions?: {
    questionId: number;
    title: string;
    score: number | null;
    feedback: string | null;
    status: string;
  }[];
}

export default function CandidateResults() {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(
          `${API_URL}/attempts/my-results`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load history");
        }

        setResults(data.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return "text-green-400";
      case "IN_PROGRESS":
        return "text-yellow-400";
      case "EXPIRED":
        return "text-red-400";
      default:
        return "text-slate-400";
    }
  };

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-8">
        <Link
          href="/candidate/dashboard"
          className="text-cyan-400 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold mt-6 text-green-400">
          Assessment History
        </h1>

        <p className="text-slate-400 mt-2">
          View all your assessment attempts, statuses and results.
        </p>

        {loading && (
          <p className="mt-8 text-slate-300">
            Loading assessment history...
          </p>
        )}

        {error && (
          <p className="mt-8 text-red-400">{error}</p>
        )}

        {!loading && !error && results.length === 0 && (
          <p className="mt-8 text-slate-400">
            No assessment history found yet.
          </p>
        )}

        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {results.map((item) => (
            <div
              key={item.attemptId}
              className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
            >
              <h2 className="text-xl font-semibold">
                {item.assessmentTitle || `Assessment #${item.assessmentId}`}
              </h2>

              <div className="space-y-2 mt-4 text-slate-300">
                <p>Assessment ID: {item.assessmentId}</p>
                <p>Attempt ID: {item.attemptId}</p>
                <p>Attempt Number: {item.attemptNumber}</p>

                <p>
                  Started:{" "}
                  {item.startedAt
                    ? new Date(item.startedAt).toLocaleString()
                    : "N/A"}
                </p>

                <p>
                  Expires:{" "}
                  {item.expiresAt
                    ? new Date(item.expiresAt).toLocaleString()
                    : "N/A"}
                </p>

                <p>
                  Submitted:{" "}
                  {item.submittedAt
                    ? new Date(item.submittedAt).toLocaleString()
                    : "Not submitted"}
                </p>

                {item.result ? (
                  <>
                    <p>
                      Score: {item.result.totalScore} / {item.result.maxScore}
                    </p>
                    <p>
                      Percentage:{" "}
                      {Number(item.result.percentage).toFixed(2)}%
                    </p>
                  </>
                ) : (
                  <p className="text-slate-400">
                    Score: Not evaluated yet
                  </p>
                )}
              </div>

              <p className={`mt-5 font-bold ${getStatusColor(item.status)}`}>
                Status: {item.status}
              </p>

              {item.result && (
                <p
                  className={`mt-2 font-semibold ${
                    item.result.passed
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  Result: {item.result.passed ? "PASSED" : "NOT PASSED"}
                </p>
              )}

              {item.writtenSubmissions &&
                item.writtenSubmissions.length > 0 && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <h3 className="font-semibold text-cyan-400 mb-3">
                      Written Evaluation Feedback
                    </h3>

                    {item.writtenSubmissions.map((submission) => (
                      <div
                        key={submission.questionId}
                        className="mb-3 rounded-lg bg-[#080d19] p-4"
                      >
                        <p className="font-medium text-white">
                          {submission.title}
                        </p>

                        <p className="mt-2 text-slate-300">
                          Score: {submission.score ?? "Pending"}
                        </p>

                        <p className="mt-2 text-slate-400">
                          Feedback:{" "}
                          {submission.feedback ||
                            "Feedback not available yet."}
                        </p>

                        <p className="mt-2 text-sm text-slate-500">
                          Evaluation Status: {submission.status}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          ))}
        </div>
      </main>
    </DashboardGuard>
  );
}
