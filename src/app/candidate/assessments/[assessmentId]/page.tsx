"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

type Attempt = {
  id: number;
  assessmentId: number;
  status: string;
  startedAt: string;
  expiresAt: string;
  attemptNumber: number;
};

type Question = {
  id: number;
  type: string;
  title: string;
  description: string;
  points: number;
  options?: string[] | string | null;
};

function AssessmentAttemptContent() {
  const params = useParams();
  const router = useRouter();

  const assessmentId = Number(params.assessmentId);

  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [codeAnswers, setCodeAnswers] = useState<Record<number, string>>({});
  const [languages, setLanguages] = useState<Record<number, string>>({});
  const [customInputs, setCustomInputs] = useState<Record<number, string>>({});
  const [runOutputs, setRunOutputs] = useState<Record<number, any>>({});
  const [runningQuestion, setRunningQuestion] = useState<number | null>(null);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("Starting assessment...");
  const [loading, setLoading] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
const [tabSwitchCount, setTabSwitchCount] = useState(0);
const [showTabWarning, setShowTabWarning] = useState(false);

  useEffect(() => {
    async function startAssessment() {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          router.replace("/login");
          return;
        }

      const response = await fetch(`${API_URL}/attempts/start`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ assessmentId }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to start assessment");
        }

        const currentAttempt = data.data;
        setAttempt(currentAttempt);

        const questionResponse = await fetch(
         `${API_URL}/assessments/${assessmentId}/candidate-problems`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const questionData = await questionResponse.json();

        if (!questionResponse.ok || !questionData.success) {
          throw new Error(
            questionData.message || "Failed to load assessment questions"
          );
        }

        const questionList = Array.isArray(questionData.data)
          ? questionData.data
          : questionData.data?.data || [];

        setQuestions(questionList);
        setMessage("Assessment started successfully!");
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (assessmentId > 0) {
      startAssessment();
    } else {
      setMessage("Invalid assessment ID.");
      setLoading(false);
    }
  }, [assessmentId, router]);

  useEffect(() => {
    if (!attempt?.expiresAt || result) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor(
          (new Date(attempt.expiresAt).getTime() - Date.now()) / 1000
        )
      );

      setSecondsLeft(remaining);
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [attempt, result]);
  useEffect(() => {
    if (!attempt || result) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((previous) => previous + 1);
        setShowTabWarning(true);

        const token = localStorage.getItem("accessToken");

        if (token && attempt?.id) {
          fetch(`${API_URL}/attempts/${attempt.id}/cheating-activity`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              action: "TAB_SWITCH",
            }),
          }).catch((error) => {
            console.error("Failed to record tab switch:", error);
          });
        }
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [attempt, result]);
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const selectAnswer = (questionId: number, option: string) => {
    const answer = option.replace(/^[a-z]\.\s*/i, "").trim();

    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
  };

  const runCode = async (questionId: number) => {
    if (!attempt || runningQuestion !== null) return;

    const code = codeAnswers[questionId] || "";
    if (!code.trim()) {
      setMessage("Please write your code first.");
      return;
    }

    setRunningQuestion(questionId);
    setRunOutputs((previous) => ({ ...previous, [questionId]: null }));

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(API_URL + "/submissions/run",  {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          attemptId: attempt.id,
          assessmentQuestionId: questionId,
          code,
          language: languages[questionId] || "python",
          input: customInputs[questionId] || "",
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Code execution failed");
      }

      setRunOutputs((previous) => ({ ...previous, [questionId]: data.data }));
    } catch (error) {
      setRunOutputs((previous) => ({
        ...previous,
        [questionId]: {
          status: "Error",
          stderr: error instanceof Error ? error.message : "Code execution failed",
        },
      }));
    } finally {
      setRunningQuestion(null);
    }
  };

  const submitAssessment = async () => {
    if (!attempt || submitting || result) return;

    if (secondsLeft <= 0) {
      setMessage("Assessment time has expired.");
      return;
    }

      const hasAnswer = questions.some((question) => {
        if (question.type === "MCQ") {
          return answers[question.id] !== undefined;
        }

        if (question.type === "CODING") {
          return Boolean((codeAnswers[question.id] || "").trim());
        }

        if (question.type === "WRITTEN") {
          return Boolean((writtenAnswers[question.id] || "").trim());
        }

        return false;
      });

      if (!hasAnswer) {
        setMessage("Please answer at least one question before submitting.");
        return;
      }
    const confirmed = window.confirm(
      "Are you sure you want to submit your assessment?"
    );

    if (!confirmed) return;

    setSubmitting(true);
    setMessage("Submitting your assessment...");

    try {
      const token = localStorage.getItem("accessToken");

        if (!token) {
          router.replace("/login");
          return;
        }

        for (const question of questions) {
          const writtenAnswer = (writtenAnswers[question.id] || "").trim();

          if (question.type === "MCQ" && answers[question.id] === undefined) continue;
          if (question.type === "CODING" && !(codeAnswers[question.id] || "").trim()) continue;
          if (question.type === "WRITTEN" && !writtenAnswer) continue;
          if (!["MCQ", "CODING", "WRITTEN"].includes(question.type)) continue;

const response = await fetch(`${API_URL}/submissions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              attemptId: attempt.id,
              assessmentQuestionId: question.id,
              ...(question.type === "MCQ"
                ? { answer: answers[question.id] }
                : question.type === "CODING"
                  ? { code: codeAnswers[question.id], language: languages[question.id] || "python" }
                  : { answer: writtenAnswer }),
            }),
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to save an answer");
          }
        }

      const response = await fetch(
        `${API_URL}/attempts/${attempt.id}/submit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to submit assessment");
      }

      setResult(data.data);
      setMessage("Assessment submitted successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.push("/candidate/invitations")}
            className="text-cyan-400 hover:text-cyan-300 mb-6"
          >
            ← Back to My Invitations
          </button>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              Assessment Attempt
            </h1>

            <p className="text-slate-400 mt-2">
              Assessment ID: {assessmentId}
            </p>

            <p className="mt-6 text-slate-300">{message}</p>

            {showTabWarning && (
              <div className="mt-4 rounded-lg border border-red-500 bg-red-500/10 p-4">
                <p className="font-bold text-red-400">
                  ⚠️ Warning: Tab Switching Detected!
                </p>
                <p className="mt-2 text-white">
                  You have switched tabs {tabSwitchCount} time(s).
                </p>
                <button
                  onClick={() => setShowTabWarning(false)}
                  className="mt-3 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  I Understand
                </button>
              </div>
            )}

            {loading && <p className="mt-4">Please wait...</p>}

            {attempt && (
              <div className="mt-6 space-y-3 border-b border-white/10 pb-6">
                <p>Attempt ID: {attempt.id}</p>
                <p>Attempt Number: {attempt.attemptNumber}</p>
                <p>Status: {result ? "SUBMITTED" : attempt.status}</p>
                <p>
                  Started At: {new Date(attempt.startedAt).toLocaleString()}
                </p>
                <p>
                  Expires At: {new Date(attempt.expiresAt).toLocaleString()}
                </p>

                {!result && (
                  <p className="text-xl font-bold text-yellow-400">
                    Time Remaining: {formatTime(secondsLeft)}
                  </p>
                )}
              </div>
            )}

            {attempt && !result && !loading && (
              <div className="mt-8 space-y-8">
                <h2 className="text-2xl font-bold text-cyan-400">
                  Assessment Questions
                </h2>

                {questions.map((question, index) => {
                  let options: string[] = [];

                  try {
                    options =
                      typeof question.options === "string"
                        ? JSON.parse(question.options)
                        : question.options || [];
                  } catch {
                    options = [];
                  }

                  return (
                    <div
                      key={question.id}
                      className="rounded-lg border border-white/10 bg-[#080d19] p-5"
                    >
                      <div className="flex justify-between gap-4">
                        <h3 className="text-lg font-semibold">
                          {index + 1}. {question.title}
                        </h3>

                        <span className="text-cyan-400 whitespace-nowrap">
                          {question.points} marks
                        </span>
                      </div>

                      <p className="mt-3 text-slate-300 whitespace-pre-line">
                        {question.description}
                      </p>

                      {question.type === "MCQ" ? (
                        <div className="mt-5 flex flex-col gap-3">
                          {options.map((option, optionIndex) => {
                            const value = option
                              .replace(/^[a-z]\.\s*/i, "")
                              .trim();

                            return (
                              <label
                                key={optionIndex}
                                className={`flex w-full items-center gap-3 rounded-lg border p-3 cursor-pointer ${
                                  answers[question.id] === value
                                    ? "border-cyan-400 bg-cyan-400/10"
                                    : "border-white/10 hover:border-cyan-400/50"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question-${question.id}`}
                                  value={value}
                                  checked={answers[question.id] === value}
                                  onChange={() =>
                                    selectAnswer(question.id, value)
                                  }
                                  disabled={secondsLeft <= 0 || submitting}
                                  className="accent-cyan-400"
                                />

                                <span>{option}</span>
                              </label>
                            );
                          })}
                        </div>
                      ) : question.type === "CODING" ? (
                        <div className="mt-5 space-y-4">
                          <div>
                            <label className="mb-2 block text-sm text-slate-300">Programming Language</label>
                            <select
                              value={languages[question.id] || "python"}
                              onChange={(e) => setLanguages((prev) => ({ ...prev, [question.id]: e.target.value }))}
                              disabled={secondsLeft <= 0 || submitting}
                              className="w-full rounded-lg border border-white/10 bg-[#111a2d] p-3 text-white"
                            >
                              <option value="python">Python</option>
                              <option value="javascript">JavaScript</option>
                              <option value="cpp">C++</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-2 block text-sm text-slate-300">Your Code</label>
                            <textarea
                              value={codeAnswers[question.id] || ""}
                              onChange={(e) => setCodeAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                              placeholder="Write your code here..."
                              rows={12}
                              disabled={secondsLeft <= 0 || submitting}
                              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-4 font-mono text-sm text-green-300 outline-none focus:border-cyan-400"
                            />
                          </div>
                          <div>
                            <label className="mb-2 block text-sm text-slate-300">Custom Input (stdin)</label>
                            <textarea
                              value={customInputs[question.id] || ""}
                              onChange={(e) => setCustomInputs((prev) => ({ ...prev, [question.id]: e.target.value }))}
                              placeholder="Enter custom input..."
                              rows={3}
                              disabled={secondsLeft <= 0 || submitting}
                              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 font-mono text-sm text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => runCode(question.id)}
                            disabled={secondsLeft <= 0 || submitting || runningQuestion !== null}
                            className="rounded-lg bg-green-500 px-6 py-2 font-bold text-[#080d19] hover:bg-green-400 disabled:bg-slate-600 disabled:cursor-not-allowed"
                          >
                            {runningQuestion === question.id ? "Running..." : "Run Code"}
                          </button>
                          {runOutputs[question.id] && (
                            <div className="rounded-lg border border-white/10 bg-[#080d19] p-4 space-y-2">
                              <p className="font-semibold text-cyan-400">Execution Result</p>
                              <p className="text-sm text-slate-300">Status: {runOutputs[question.id].status}</p>
                              {runOutputs[question.id].stdout !== null && runOutputs[question.id].stdout !== undefined && (
                                <pre className="whitespace-pre-wrap break-words text-sm text-green-300">Output: {runOutputs[question.id].stdout}</pre>
                              )}
                              {(runOutputs[question.id].stderr || runOutputs[question.id].compileOutput) && (
                                <pre className="whitespace-pre-wrap break-words text-sm text-red-400">{runOutputs[question.id].stderr || runOutputs[question.id].compileOutput}</pre>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                          <div className="mt-5">
                            <label className="mb-2 block text-sm text-slate-300">Your Answer</label>
                            <textarea
                              value={writtenAnswers[question.id] || ""}
                              onChange={(e) => setWrittenAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                              placeholder="Write your answer here..."
                              rows={8}
                              disabled={secondsLeft <= 0 || submitting}
                              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-4 text-white outline-none focus:border-cyan-400"
                            />
                          </div>
                      )}
                    </div>
                  );
                })}

                {questions.length === 0 && (
                  <p className="text-slate-400">
                    No questions found for this assessment.
                  </p>
                )}

                <button
                  onClick={submitAssessment}
                  disabled={
                    submitting ||
                    secondsLeft <= 0 ||
                    questions.length === 0
                  }
                  className="w-full rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-600 disabled:cursor-not-allowed text-[#080d19] font-bold py-3"
                >
                  {submitting ? "Submitting..." : "Submit Assessment"}
                </button>
              </div>
            )}

            {result && (
              <div className="mt-8 rounded-lg border border-cyan-400/30 bg-[#080d19] p-6 space-y-3">
                <h2 className="text-2xl font-bold text-cyan-400">
                  Assessment Result
                </h2>

                <p>Total Score: {result.totalScore}</p>
                <p>Maximum Score: {result.maxScore}</p>
                <p>
                  Percentage:{" "}
                  {Number(result.percentage).toFixed(2)}%
                </p>
                <p>
                  Result:{" "}
                  <span
                    className={
                      result.passed ? "text-green-400" : "text-red-400"
                    }
                  >
                    {result.passed ? "PASSED" : "NOT PASSED"}
                  </span>
                </p>

                <button
                  onClick={() => router.push("/candidate/dashboard")}
                  className="mt-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-[#080d19] font-bold px-6 py-3"
                >
                  Back to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}

export default function AssessmentAttemptPage() {
  return (
    <Suspense fallback={<p className="p-6 text-white">Loading assessment...</p>}>
      <AssessmentAttemptContent />
    </Suspense>
  );
}
