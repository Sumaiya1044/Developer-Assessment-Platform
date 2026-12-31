"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

type QuestionType = "MCQ" | "WRITTEN" | "CODING";

type Assessment = {
  id: number;
  title: string;
  status: string;
  price: number;
  companyId: number;
};

const questionSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(300),
  description: z.string().trim().min(1, "Description is required").max(10000),
  marks: z.coerce.number().int().min(1, "Marks must be at least 1"),
  position: z.coerce.number().int().min(1, "Position must be at least 1"),
  options: z.string(),
  testCases: z.string(),
});

export default function ManageQuestionsPage() {
  const router = useRouter();

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState("");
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
  const [assessmentLoading, setAssessmentLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const selectedAssessment = assessments.find(
    (assessment) => String(assessment.id) === selectedAssessmentId
  );

  useEffect(() => {
    async function loadAssessments() {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          router.replace("/login");
          return;
        }

        const response = await fetch(
          `${API_URL}/assessments/my-assessments`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load assessments");
        }

        const list = Array.isArray(data.data) ? data.data : [];
        const draftAssessments = list.filter(
          (item: Assessment) => item.status?.toUpperCase() === "DRAFT"
        );

        setAssessments(draftAssessments);

        if (draftAssessments.length > 0) {
          setSelectedAssessmentId(String(draftAssessments[0].id));
        } else {
          setSelectedAssessmentId("");
        }
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Could not load assessments"
        );
      } finally {
        setAssessmentLoading(false);
      }
    }

    loadAssessments();
  }, [router]);

  useEffect(() => {
    async function loadQuestions() {
      if (!selectedAssessmentId) return;

      try {
        const token = localStorage.getItem("accessToken");

        const response = await fetch(
          `${API_URL}/assessments/${selectedAssessmentId}/problems`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await response.json();

        if (response.ok && Array.isArray(data.data)) {
          setPosition(String(data.data.length + 1));
        } else {
          setPosition("1");
        }
      } catch {
        setPosition("1");
      }
    }

    loadQuestions();
  }, [selectedAssessmentId]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const validation = questionSchema.safeParse({
      title,
      description,
      marks,
      position,
      options,
      testCases,
    });

    if (!validation.success) {
      setMessage(validation.error.issues[0]?.message || "Invalid form data");
      setSuccess(false);
      return;
    }

    if (type === "MCQ") {
      const choices = options
        .split("\n")
        .map((option) => option.trim())
        .filter(Boolean);

      if (choices.length < 2) {
        setMessage("MCQ must have at least 2 options.");
        setSuccess(false);
        return;
      }
    }

    if (type === "CODING" && testCases.trim()) {
      try {
        const parsed = JSON.parse(testCases);

        if (!Array.isArray(parsed)) {
          throw new Error("Test cases must be a JSON array.");
        }
      } catch {
        setMessage("Please enter valid JSON array for Test Cases.");
        setSuccess(false);
        return;
      }
    }

    if (!selectedAssessment) {
      setMessage("Please select an assessment first.");
      setSuccess(false);
      return;
    }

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
        companyId: selectedAssessment.companyId,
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
        ...(expectedAnswer.trim() && { expectedAnswer }),
        ...(solution.trim() && { solution }),
        ...(parsedTestCases !== undefined && {
          testCases: parsedTestCases,
        }),
      };

      const questionResponse = await fetch(`${API_URL}/problems`, {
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
        `${API_URL}/assessments/${selectedAssessmentId}/problems`,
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
      setMessage(
        `Question created and added successfully! Question ID: ${problemId}`
      );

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
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-10">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.push("/company/dashboard")}
            className="text-cyan-400 hover:text-cyan-300 mb-6"
          >
            ← Back to Dashboard
          </button>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              Manage Questions
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Add MCQ, Written or Coding questions to your assessment.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">
                  Select Assessment
                </label>

                {assessmentLoading ? (
                  <p className="text-slate-400">Loading assessments...</p>
                ) : assessments.length === 0 ? (
                  <p className="text-red-400">
                    No draft assessments available. Create a new assessment first.
                  </p>
                ) : (
                  <select
                    required
                    value={selectedAssessmentId}
                    onChange={(e) => {
                      setSelectedAssessmentId(e.target.value);
                      setMessage("");
                    }}
                    className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                  >
                    {assessments.map((assessment) => (
                      <option key={assessment.id} value={assessment.id}>
                        ID: {assessment.id} - {assessment.title} -{" "}
                        {assessment.status}
                      </option>
                    ))}
                  </select>
                )}
              </div>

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
                <label className="block mb-2 font-medium">Marks</label>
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
                disabled={loading || assessmentLoading || !selectedAssessment}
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
