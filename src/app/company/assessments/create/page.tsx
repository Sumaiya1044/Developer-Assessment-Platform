"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

export default function CreateAssessmentPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [passingScore, setPassingScore] = useState("60");
  const [maxAttempts, setMaxAttempts] = useState("1");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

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

      const response = await fetch(`${API_URL}/v1/assessments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          companyId: 1,
          title,
          description,
          durationMinutes: Number(durationMinutes),
          passingScore: Number(passingScore),
          maxAttempts: Number(maxAttempts),
          price: 0,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to create assessment");
      }

      setSuccess(true);
      setMessage(
        `Assessment created successfully! Assessment ID: ${data.data?.id ?? "Created"}`
      );

      setTitle("");
      setDescription("");
      setDurationMinutes("60");
      setPassingScore("60");
      setMaxAttempts("1");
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
              Create Assessment
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Create a new assessment for your candidates.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">
                  Assessment Title
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter assessment title"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={5000}
                  rows={4}
                  placeholder="Describe this assessment"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Passing Score
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={passingScore}
                  onChange={(e) => setPassingScore(e.target.value)}
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Maximum Attempts
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(e.target.value)}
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
                {loading ? "Creating..." : "Create Assessment"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
