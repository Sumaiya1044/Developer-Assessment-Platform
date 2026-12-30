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

interface WrittenSubmissionItem {
  submissionId: number;
  assessmentQuestionId: number;
  title: string;
  description: string;
  answer: string | null;
  score: number | null;
  maxMarks: number;
  feedback: string | null;
  status: string;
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
  } | null;
  result: {
    totalScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
  };
  writtenSubmissions: WrittenSubmissionItem[];
}

interface EvaluationDraft {
  score: string;
  feedback: string;
}

export default function CompanyResults() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loadingAssessments, setLoadingAssessments] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [evaluatingId, setEvaluatingId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, EvaluationDraft>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchResults = async (assessmentId: string) => {
    const token = localStorage.getItem("accessToken");

    const response = await fetch(
      `https://devassess-backend.onrender.com/api/v1/attempts/assessment/${assessmentId}/results`,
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
  };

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

    const loadResults = async () => {
      try {
        setLoadingResults(true);
        setError("");
        setResults([]);
        await fetchResults(selectedId);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoadingResults(false);
      }
    };

    loadResults();
  }, [selectedId]);

  const updateDraft = (
    submissionId: number,
    field: keyof EvaluationDraft,
    value: string,
  ) => {
    setDrafts((previous) => ({
      ...previous,
      [submissionId]: {
        score: previous[submissionId]?.score ?? "",
        feedback: previous[submissionId]?.feedback ?? "",
        [field]: value,
      },
    }));
  };

  const handleEvaluate = async (submission: WrittenSubmissionItem) => {
    const draft = drafts[submission.submissionId];

    if (!draft || draft.score.trim() === "") {
      setError("Please enter a score before evaluation.");
      return;
    }

    const score = Number(draft.score);

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > submission.maxMarks
    ) {
      setError(`Score must be between 0 and ${submission.maxMarks}.`);
      return;
    }

    try {
      setEvaluatingId(submission.submissionId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("accessToken");

      const response = await fetch(
        `https://devassess-backend.onrender.com/api/v1/attempts/submissions/${submission.submissionId}/evaluate`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            score,
            feedback: draft.feedback,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Evaluation failed");
      }

      await fetchResults(selectedId);
      setSuccess("Written answer evaluated successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Evaluation failed",
      );
    } finally {
      setEvaluatingId(null);
    }
  };

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-8">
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
            <p className="text-slate-400">No assessments found.</p>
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

        {success && (
          <p className="mt-6 text-green-400">{success}</p>
        )}

        {loadingResults && (
          <p className="mt-8 text-slate-300">
            Loading candidate results...
          </p>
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
              className="rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6"
            >
              <h2 className="text-xl font-semibold text-cyan-400">
                {item.candidate?.name || "Unknown Candidate"}
              </h2>

              <p className="text-slate-400 mt-1">
                {item.candidate?.email || "N/A"}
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

              {item.writtenSubmissions?.length > 0 && (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <h3 className="text-lg font-semibold text-green-400 mb-4">
                    Written Answers
                  </h3>

                  {item.writtenSubmissions.map((submission) => (
                    <div
                      key={submission.submissionId}
                      className="mb-5 rounded-lg border border-white/10 bg-[#080d19] p-4"
                    >
                      <h4 className="font-semibold text-cyan-300">
                        {submission.title}
                      </h4>

                      <p className="mt-2 text-sm text-slate-400 whitespace-pre-wrap">
                        {submission.description}
                      </p>

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-slate-300">
                          Candidate Answer
                        </p>
                        <p className="mt-2 rounded-lg bg-[#111a2d] p-3 text-sm text-slate-200 whitespace-pre-wrap">
                          {submission.answer || "No answer provided"}
                        </p>
                      </div>

                      <p className="mt-3 text-sm text-slate-300">
                        Current Score: {submission.score ?? "Not evaluated"} / {submission.maxMarks}
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Status: {submission.status}
                      </p>

                      {submission.feedback && (
                        <p className="mt-2 text-sm text-slate-400">
                          Previous Feedback: {submission.feedback}
                        </p>
                      )}

                      <div className="mt-4">
                        <label className="block text-sm text-slate-300 mb-2">
                          Score (Maximum: {submission.maxMarks})
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={submission.maxMarks}
                          step="any"
                          value={
                            drafts[submission.submissionId]?.score ??
                            (submission.score !== null
                              ? String(submission.score)
                              : "")
                          }
                          onChange={(e) =>
                            updateDraft(
                              submission.submissionId,
                              "score",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#111a2d] p-3 text-white outline-none focus:border-cyan-400"
                          placeholder="Enter score"
                        />
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm text-slate-300 mb-2">
                          Feedback
                        </label>
                        <textarea
                          value={
                            drafts[submission.submissionId]?.feedback ??
                            submission.feedback ??
                            ""
                          }
                          onChange={(e) =>
                            updateDraft(
                              submission.submissionId,
                              "feedback",
                              e.target.value,
                            )
                          }
                          rows={3}
                          className="w-full rounded-lg border border-white/10 bg-[#111a2d] p-3 text-white outline-none focus:border-cyan-400"
                          placeholder="Write feedback for candidate..."
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEvaluate(submission)}
                        disabled={evaluatingId === submission.submissionId}
                        className="mt-4 rounded-lg bg-green-500 px-5 py-2 font-semibold text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {evaluatingId === submission.submissionId
                          ? "Evaluating..."
                          : "Evaluate"}
                      </button>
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
