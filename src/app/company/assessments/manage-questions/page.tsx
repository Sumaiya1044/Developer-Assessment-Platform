"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

type QuestionType = "MCQ" | "WRITTEN" | "CODING";

export default function ManageQuestionsPage() {
  const router = useRouter();

  const [type, setType] = useState<QuestionType>("MCQ");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [marks, setMarks] = useState("1");
  const [options, setOptions] = useState("");
  const [expectedAnswer, setExpectedAnswer] = useState("");
  const [solution, setSolution] = useState("");
  const [testCases, setTestCases] = useState("");
  const [position, setPosition] = useState("1");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const token = localStorage.getItem("accessToken");
      const response = await fetch(
          `${API_URL}/v1/assessments/1/problems`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await response.json();

        if (response.ok && Array.isArray(data.data)) {
          setPosition(String(data.data.length + 1));
        }
      } catch {
        // Keep the default position if loading fails.
      }
    }

    loadQuestions();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      let parsedTestCases;

      if (type === "CODING" && testCases.trim()) {
        parsedTestCases = JSON.parse(testCases);
      }

      const questionBody = {
        companyId: 1,
        type,
        title,
        description,
        marks: Number(marks),
        ...(type === "MCQ" && {
          options: options
            .split("\n")
            .map((option) => option.trim())
            .filter(Boolean),
        }),
        ...(expectedAnswer.trim() && {
          expectedAnswer,
        }),
        ...(solution.trim() && { solution }),
        ...(parsedTestCases !== undefined && {
          testCases: parsedTestCases,
        }),
      };

      const questionResponse = await fetch(`${API_URL}/v1/problems`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(questionBody),
      });

      const questionData = await questionResponse.json();

      if (!questionResponse.ok || !questionData.success) {
        throw new Error(
          questionData.message || "Failed to create question"
        );
      }

      const problemId = questionData.data.id;

      const attachResponse = await fetch(
        `${API_URL}/v1/assessments/1/problems`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            problemId,
            position: Number(position),
          }),
        }
      );

      const attachData = await attachResponse.json();

      if (!attachResponse.ok || !attachData.success) {
        throw new Error(
          `Question created (ID: ${problemId}), but adding it to the assessment failed: ${
            attachData.message || "Unknown error"
          }`
        );
      }

      setSuccess(true);
      setMessage(`Question created and added successfully! Question ID: ${problemId}`);

      setTitle("");
      setDescription("");
      setOptions("");
      setExpectedAnswer("");
      setSolution("");
      setTestCases("");
      setPosition(String(Number(position) + 1));
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white p-6 md:p-10">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.push("/company/dashboard")}
            className="text-cyan-400 hover:text-cyan-300 mb-6"
          >
            ← Back to Dashboard
          </button>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              Manage Questions
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Add MCQ, Written or Coding questions to your assessment.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">
                  Question Type
                </label>

                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as QuestionType)}
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                >
                  <option value="MCQ">MCQ</option>
                  <option value="WRITTEN">Written</option>
                  <option value="CODING">Coding</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Question Title
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={300}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter question title"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Question Description
                </label>
                <textarea
                  required
                  maxLength={10000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write your question here"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              {type === "MCQ" && (
                <div>
                  <label className="block mb-2 font-medium">
                    Options (One option per line)
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={options}
                    onChange={(e) => setOptions(e.target.value)}
                    placeholder={"Option A\nOption B\nOption C\nOption D"}
                    className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div>
                <label className="block mb-2 font-medium">
                  Expected Answer
                </label>
                <input
                  value={expectedAnswer}
                  onChange={(e) => setExpectedAnswer(e.target.value)}
                  placeholder="Enter expected answer (optional)"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              {type === "CODING" && (
                <div>
                  <label className="block mb-2 font-medium">
                    Test Cases (JSON)
                  </label>
                  <textarea
                    rows={5}
                    value={testCases}
                    onChange={(e) => setTestCases(e.target.value)}
                    placeholder='[{"input":"2 3","expectedOutput":"5"}]'
                    className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block mb-2 font-medium">
                  Solution (Optional)
                </label>
                <textarea
                  rows={3}
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  placeholder="Enter solution or explanation"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Marks
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Question Position
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              {message && (
                <p className={success ? "text-green-400" : "text-red-400"}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 py-3 font-semibold"
              >
                {loading ? "Adding Question..." : "Create & Add Question"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
