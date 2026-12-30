"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

type Invitation = {
  id: number;
  assessmentId: number;
  status: string;
  expiresAt: string | null;
};

export default function MyInvitationsPage() {
  const router = useRouter();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [message, setMessage] = useState("Loading invitations...");
  const [loadingId, setLoadingId] = useState<number | null>(null);

  async function loadInvitations() {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
       `${API_URL}/invitations/my-invitations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load invitations");
      }

      const list = Array.isArray(data.data) ? data.data : [];

      setInvitations(list);
      setMessage(list.length ? "" : "You have no invitations yet.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to load invitations."
      );
    }
  }

  useEffect(() => {
    loadInvitations();
  }, []);

  async function respond(id: number, status: "ACCEPTED" | "DECLINED") {
    setLoadingId(id);
    setMessage("");

    try {
      const token = localStorage.getItem("accessToken");

      const response = await fetch(
       `${API_URL}/invitations/${id}/respond`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to respond to invitation");
      }

      await loadInvitations();
      setMessage(`Invitation ${status.toLowerCase()} successfully!`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.push("/candidate/dashboard")}
            className="text-cyan-400 hover:text-cyan-300 mb-6"
          >
            ← Back to Dashboard
          </button>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              My Invitations
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              View and respond to your assessment invitations.
            </p>

            {message && (
              <p className="text-slate-300 mb-5">{message}</p>
            )}

            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="rounded-lg border border-white/10 bg-[#080d19] p-5"
                >
                  <h2 className="text-lg font-semibold">
                    Assessment ID: {invitation.assessmentId}
                  </h2>

                  <p className="text-slate-400 mt-2">
                    Invitation ID: {invitation.id}
                  </p>

                  <p className="mt-2">
                    Status: <span className="text-cyan-400">{invitation.status}</span>
                  </p>

                  <p className="text-slate-400 mt-2">
                    Expires: {invitation.expiresAt
                      ? new Date(invitation.expiresAt).toLocaleString()
                      : "No expiry date"}
                  </p>

                  {invitation.status === "ACCEPTED" && (
                    <button
                      onClick={() => router.push(`/candidate/assessments/${invitation.assessmentId}`)}
                      className="mt-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-5 py-2"
                    >
                      Start Assessment
                    </button>
                  )}

                  {invitation.status === "PENDING" && (
                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() => respond(invitation.id, "ACCEPTED")}
                        disabled={loadingId !== null}
                        className="rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 px-5 py-2"
                      >
                        {loadingId === invitation.id ? "Please wait..." : "Accept"}
                      </button>

                      <button
                        onClick={() => respond(invitation.id, "DECLINED")}
                        disabled={loadingId !== null}
                        className="rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 px-5 py-2"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
