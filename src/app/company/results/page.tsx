"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

interface AssessmentItem {
  id: number;
  title: string;
  passingScore: number;
  status?: string;
}

interface ResultItem {
  attemptId: number;
  attemptNumber: number;
  status: string;
  submittedAt: string | null;
  candidate: {
    id: number;
    name: string;
    email: string;
  };
  result: {
    totalScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
  };
}

export default function CompanyResults() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loadingAssessments, setLoadingAssessments] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        const response = await fetch(
          "https://devassess-backend.onrender.com/api/v1/assessments/my-assessments",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load assessments");
        }

        const items: AssessmentItem[] = data.data || [];
        setAssessments(items);

        if (items.length > 0) {
          setSelectedId(String(items[0].id));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoadingAssessments(false);
      }
    };

    fetchAssessments();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setResults([]);
      return;
    }

    const fetchResults = async () => {
      try {
        setLoadingResults(true);
        setError("");
        setResults([]);

        const token = localStorage.getItem("accessToken");

        const response = await fetch(
          `https://devassess-backend.onrender.com/api/v1/attempts/assessment/${selectedId}/results`,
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

        setResults(data.data?.results || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoadingResults(false);
      }
    };

    fetchResults();
  }, [selectedId]);

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white p-8">
        <Link
          href="/company/dashboard"
          className="text-cyan-400 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold mt-6 text-green-400">
          Assessment Results
        </h1>

        <p className="text-slate-400 mt-2">
          View candidate scores and performance in your assessments.
        </p>

        <div className="mt-8 max-w-xl">
          <label className="block text-slate-300 mb-2">
            Select Assessment
          </label>

          {loadingAssessments ? (
            <p className="text-slate-300">Loading assessments...</p>
          ) : assessments.length === 0 ? (
            <p className="text-slate-400">
              No assessments found.
            </p>
          ) : (
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#111a2d] p-3 text-white outline-none focus:border-cyan-400"
            >
              {assessments.map((assessment) => (
                <option
                  key={assessment.id}
                  value={assessment.id}
                  className="bg-[#111a2d]"
                >
                  {assessment.title} (ID: {assessment.id})
                </option>
              ))}
            </select>
          )}
        </div>

        {error && (
          <p className="mt-6 text-red-400">{error}</p>
        )}

        {loadingResults && (
          <p className="mt-8 text-slate-300">Loading candidate results...</p>
        )}

        {!loadingAssessments &&
          !loadingResults &&
          !error &&
          selectedId &&
          results.length === 0 && (
            <p className="mt-8 text-slate-400">
              No submitted candidate results found for this assessment yet.
            </p>
          )}

        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {results.map((item) => (
            <div
              key={item.attemptId}
              className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
            >
              <h2 className="text-xl font-semibold text-cyan-400">
                {item.candidate.name}
              </h2>

              <p className="text-slate-400 mt-1">
                {item.candidate.email}
              </p>

              <div className="space-y-2 mt-5 text-slate-300">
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
                {item.result.passed ? "PASSED" : "FAILED"}
              </p>
            </div>
          ))}
        </div>
      </main>
    </DashboardGuard>
  );
}
