"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

interface Assessment {
  id: number;
  title: string;
  status: string;
  price?: number;
}

export default function PublishAssessmentPage() {
  const router = useRouter();

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const fetchAssessments = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/assessments/my-assessments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load assessments");
      }

      const list: Assessment[] = Array.isArray(data.data)
        ? data.data
        : [];

      const draftAssessments = list.filter(
        (item) => item.status?.toUpperCase() === "DRAFT"
      );

      setAssessments(draftAssessments);

      if (draftAssessments.length > 0) {
        setSelectedId(String(draftAssessments[0].id));
      } else {
        setSelectedId("");
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to load assessments."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);

  async function handlePublish() {
    if (!selectedId) {
      setMessage("Please select an assessment.");
      return;
    }

    setPublishing(true);
    setMessage("");
    setSuccess(false);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/assessments/${selectedId}/publish`,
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

      await fetchAssessments();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setPublishing(false);
    }
  }

  const selectedAssessment = assessments.find(
    (item) => String(item.id) === selectedId
  );

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => router.push("/company/dashboard")}
            className="mb-6 text-cyan-400 hover:text-cyan-300"
          >
            ← Back to Dashboard
          </button>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              Publish Assessment
            </h1>

            <p className="mt-3 text-slate-400">
              Select an assessment to make it available for candidate
              invitations.
            </p>

            {loading ? (
              <p className="mt-8 text-slate-400">
                Loading assessments...
              </p>
            ) : assessments.length === 0 ? (
              <p className="mt-8 text-yellow-400">
                No draft assessments available. Create a new assessment first.
              </p>
            ) : (
              <>
                <label className="mt-8 mb-2 block font-medium">
                  Select Assessment
                </label>

                <select
                  value={selectedId}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setMessage("");
                  }}
                  className="w-full rounded-lg border border-white/20 bg-[#080d19] p-3 text-white"
                >
                  <option value="">Choose an assessment</option>

                  {assessments.map((assessment) => (
                    <option
                      key={assessment.id}
                      value={assessment.id}
                      disabled={
                        assessment.status?.toUpperCase() !== "DRAFT"
                      }
                    >
                      ID: {assessment.id} - {assessment.title} -{" "}
                      {assessment.status}
                      {Number(assessment.price || 0) > 0
                        ? ` - ৳${assessment.price}`
                        : " - Free"}
                    </option>
                  ))}
                </select>

                {selectedAssessment && (
                  <div className="mt-4 rounded-lg bg-[#080d19] p-4 text-sm text-slate-300">
                    <p>Assessment ID: {selectedAssessment.id}</p>
                    <p>Title: {selectedAssessment.title}</p>
                    <p>Status: {selectedAssessment.status}</p>
                    <p>Price: ৳{selectedAssessment.price || 0}</p>
                  </div>
                )}

                <button
                  onClick={handlePublish}
                  disabled={
                    publishing ||
                    !selectedId ||
                    selectedAssessment?.status?.toUpperCase() !== "DRAFT"
                  }
                  className="mt-8 w-full rounded-lg bg-cyan-600 py-3 font-semibold hover:bg-cyan-500 disabled:opacity-50"
                >
                  {publishing ? "Publishing..." : "Publish Assessment"}
                </button>
              </>
            )}

            {message && (
              <p
                className={`mt-5 ${
                  success ? "text-green-400" : "text-red-400"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}