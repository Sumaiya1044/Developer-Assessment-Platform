"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

interface SubmissionItem {
  id: number;
  attemptId: number;
  assessmentQuestionId: number;
  questionId: number;
  answer?: string | null;
  code?: string | null;
  language?: string | null;
  status: string;
  score?: number | null;
  feedback?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export default function CandidateSubmissions() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login to view your submissions.");
        }

        const response = await fetch(
          "https://devassess-backend.onrender.com/api/v1/submissions/my-submissions",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load submissions");
        }

        setSubmissions(data.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, []);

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
          My Submissions
        </h1>

        <p className="text-slate-400 mt-2">
          View your submitted answers and evaluation details.
        </p>

        {loading && (
          <p className="mt-8 text-slate-300">Loading submissions...</p>
        )}

        {error && (
          <p className="mt-8 text-red-400">{error}</p>
        )}

        {!loading && !error && submissions.length === 0 && (
          <p className="mt-8 text-slate-400">
            No submissions found yet.
          </p>
        )}

        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {submissions.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
            >
              <h2 className="text-xl font-semibold">
                Submission #{item.id}
              </h2>

              <div className="space-y-2 mt-4 text-slate-300">
                <p>Attempt ID: {item.attemptId}</p>
                <p>Question ID: {item.questionId}</p>
                <p>Assessment Question ID: {item.assessmentQuestionId}</p>
                <p>Status: {item.status}</p>
                <p>Score: {item.score ?? "Not evaluated yet"}</p>
                {item.language && <p>Language: {item.language}</p>}
                {item.createdAt && (
                  <p>
                    Submitted: {new Date(item.createdAt).toLocaleString()}
                  </p>
                )}
              </div>

              {item.answer && (
                <div className="mt-5">
                  <h3 className="font-semibold text-cyan-400">Answer</h3>
                  <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-[#080d19] p-3 text-sm text-slate-300">
                    {(() => {
                      try {
                        return JSON.stringify(JSON.parse(item.answer!), null, 2);
                      } catch {
                        return item.answer;
                      }
                    })()}
                  </pre>
                </div>
              )}

              {item.code && (
                <div className="mt-5">
                  <h3 className="font-semibold text-cyan-400">Submitted Code</h3>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-[#080d19] p-3 text-sm text-slate-300">
                    {item.code}
                  </pre>
                </div>
              )}

              {item.feedback && (
                <div className="mt-5">
                  <h3 className="font-semibold text-cyan-400">Feedback</h3>
                  <p className="mt-2 text-slate-300">{item.feedback}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </DashboardGuard>
  );
}
