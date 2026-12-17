"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

export default function InviteCandidatesPage() {
  const router = useRouter();

  const [candidateId, setCandidateId] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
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

      const body = {
        assessmentId: 1,
        candidateId: Number(candidateId),
        ...(expiresAt && {
          expiresAt: new Date(expiresAt).toISOString(),
        }),
      };

      const response = await fetch(`${API_URL}/v1/invitations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to send invitation");
      }

      setSuccess(true);
      setMessage("Invitation sent successfully!");
      setCandidateId("");
      setExpiresAt("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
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
              Invite Candidates
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Send an invitation for Assessment ID 1.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">
                  Assessment ID
                </label>
                <input
                  value="1"
                  disabled
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 text-slate-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Candidate ID
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={candidateId}
                  onChange={(e) => setCandidateId(e.target.value)}
                  placeholder="Enter candidate ID"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Invitation Expiry (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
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
                {loading ? "Sending Invitation..." : "Send Invitation"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
