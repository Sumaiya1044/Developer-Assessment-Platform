"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

interface AssessmentItem {
  id: number;
  title: string;
}

interface CheatingActivity {
  id: number;
  actorId: number | null;
  action: string;
  entityType: string;
  entityId: number | null;
  metadata: unknown;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export default function CompanyCheatingActivities() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [activities, setActivities] = useState<CheatingActivity[]>([]);
  const [loadingAssessments, setLoadingAssessments] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(false);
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
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoadingAssessments(false);
      }
    };

    fetchAssessments();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setActivities([]);
      return;
    }

    const fetchActivities = async () => {
      try {
        setLoadingActivities(true);
        setError("");
        setActivities([]);

        const token = localStorage.getItem("accessToken");

        const response = await fetch(
          `https://devassess-backend.onrender.com/api/v1/attempts/assessment/${selectedId}/cheating-activities`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load cheating activities");
        }

        setActivities(Array.isArray(data.data) ? data.data : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoadingActivities(false);
      }
    };

    fetchActivities();
  }, [selectedId]);

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-8">
        <Link
          href="/company/dashboard"
          className="text-cyan-400 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold mt-6 text-red-400">
          Cheating Activities
        </h1>

        <p className="text-slate-400 mt-2">
          Review candidate browser tab-switch activity for your assessments.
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

        {error && <p className="mt-6 text-red-400">{error}</p>}

        {loadingActivities && (
          <p className="mt-8 text-slate-300">Loading cheating activities...</p>
        )}

        {!loadingAssessments &&
          !loadingActivities &&
          !error &&
          selectedId &&
          activities.length === 0 && (
            <p className="mt-8 text-slate-400">
              No cheating activities found for this assessment.
            </p>
          )}

        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="rounded-xl border border-red-500/20 bg-[#111a2d] p-4 sm:p-6"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="text-lg font-semibold text-red-400">
                  {activity.action}
                </h2>
                <span className="text-sm text-slate-400">
                  Log ID: {activity.id}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <p>Candidate User ID: {activity.actorId ?? "N/A"}</p>
                <p>Attempt ID: {activity.entityId ?? "N/A"}</p>
                <p>IP Address: {activity.ipAddress ?? "N/A"}</p>
                <p>
                  Date:{" "}
                  {activity.createdAt
                    ? new Date(activity.createdAt).toLocaleString()
                    : "N/A"}
                </p>
                <p className="break-all">
                  User Agent: {activity.userAgent ?? "N/A"}
                </p>
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold text-cyan-400 mb-2">
                  Metadata
                </p>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-[#080d19] p-3 text-xs text-slate-300">
                  {JSON.stringify(activity.metadata, null, 2) ?? "N/A"}
                </pre>
              </div>
            </div>
          ))}
        </div>
      </main>
    </DashboardGuard>
  );
}
