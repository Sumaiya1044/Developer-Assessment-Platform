"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

type Assessment = {
  id: number;
  title: string;
  description?: string;
  durationMinutes?: number;
  status: string;
};

export default function AvailableAssessmentsPage() {
  const router = useRouter();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchAssessments() {
      try {
        const response = await fetch(`${API_URL}/v1/assessments`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load assessments");
        }

        const list = Array.isArray(data.data?.data) ? data.data.data : Array.isArray(data.data)
          ? data.data
          : data.data?.assessments || [];

        setAssessments(
          list.filter((assessment: Assessment) => assessment.status === "PUBLISHED")
        );
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchAssessments();
  }, []);

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white p-6 md:p-10">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/candidate/dashboard"
            className="text-cyan-400 hover:text-cyan-300"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-cyan-400 mt-6">
            Available Assessments
          </h1>
          <p className="text-slate-400 mt-2">
            Browse published assessments.
          </p>

          {loading && <p className="mt-8">Loading assessments...</p>}

          {message && <p className="mt-8 text-red-400">{message}</p>}

          {!loading && !message && assessments.length === 0 && (
            <p className="mt-8 text-slate-400">
              No published assessments available.
            </p>
          )}

          <div className="grid gap-5 mt-8 md:grid-cols-2">
            {assessments.map((assessment) => (
              <div
                key={assessment.id}
                className="rounded-xl border border-white/10 bg-[#111a2d] p-6"
              >
                <h2 className="text-xl font-semibold">
                  {assessment.title}
                </h2>

                <p className="text-slate-400 mt-3">
                  {assessment.description || "No description available."}
                </p>

                <p className="text-slate-300 mt-4">
                  Duration: {assessment.durationMinutes ?? "N/A"} minutes
                </p>

                <button
                  onClick={() => router.push("/candidate/invitations")}
                  className="mt-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-5 py-2"
                >
                  View Invitations
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
