
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";


interface ResultItem {
  attemptId: number;
  assessmentId: number;
  attemptNumber: number;
  status: string;
  submittedAt: string | null;
  score: number | null;
  result: {
    totalScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
  };
}

export default function CandidateResults() {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        const response = await fetch(
          `https://devassess-backend.onrender.com/api/v1/attempts/my-results`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load results");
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

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white p-8">
        <Link
          href="/candidate/dashboard"
          className="text-cyan-400 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold mt-6 text-green-400">
          My Results
        </h1>

        <p className="text-slate-400 mt-2">
          View your assessment scores and results.
        </p>

        {loading && (
          <p className="mt-8 text-slate-300">Loading results...</p>
        )}

        {error && (
          <p className="mt-8 text-red-400">{error}</p>
        )}

        {!loading && !error && results.length === 0 && (
          <p className="mt-8 text-slate-400">
            No assessment results found yet.
          </p>
        )}

        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {results.map((item) => (
            <div
              key={item.attemptId}
              className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
            >
              <h2 className="text-xl font-semibold">
                Assessment #{item.assessmentId}
              </h2>

              <div className="space-y-2 mt-4 text-slate-300">
                <p>Attempt ID: {item.attemptId}</p>
                <p>Attempt Number: {item.attemptNumber}</p>
                <p>
                  Score: {item.result.totalScore} / {item.result.maxScore}
                </p>
                <p>
                  Percentage: {Number(item.result.percentage).toFixed(2)}%
                </p>
                <p>
                  Submitted:{" "}
                  {item.submittedAt
                    ? new Date(item.submittedAt).toLocaleString()
                    : "N/A"}
                </p>
              </div>

              <p
                className={`mt-5 font-bold ${
                  item.result.passed ? "text-green-400" : "text-red-400"
                }`}
              >
                {item.result.passed ? "PASSED" : "NOT PASSED"}
              </p>
            </div>
          ))}
        </div>
      </main>
    </DashboardGuard>
  );
}
