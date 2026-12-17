"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

export default function PublishAssessmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handlePublish() {
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/v1/assessments/1/publish`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to publish assessment");
      }

      setSuccess(true);
      setMessage("Assessment published successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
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
              Publish Assessment
            </h1>

            <p className="text-slate-400 mt-3">
              Publish Assessment ID 1 to make it available for candidate invitations.
            </p>

            <button
              onClick={handlePublish}
              disabled={loading}
              className="w-full mt-8 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 py-3 font-semibold"
            >
              {loading ? "Publishing..." : "Publish Assessment"}
            </button>

            {message && (
              <p className={`mt-5 ${success ? "text-green-400" : "text-red-400"}`}>
                {message}
              </p>
            )}
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
