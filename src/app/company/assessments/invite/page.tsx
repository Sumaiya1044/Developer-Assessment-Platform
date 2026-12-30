"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

const inviteSchema = z.object({
  assessmentId: z.string().regex(/^[1-9]\d*$/, "Enter a valid Assessment ID"),
  candidateId: z.string().regex(/^[1-9]\d*$/, "Enter a valid Candidate ID"),
  expiresAt: z.string().refine(
    (value) => !value || (
      !Number.isNaN(new Date(value).getTime()) &&
      new Date(value).getTime() > Date.now()
    ),
    "Expiry date must be in the future"
  ),
});

type InviteFormData = z.infer<typeof inviteSchema>;

export default function InviteCandidatesPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      assessmentId: "3",
      candidateId: "",
      expiresAt: "",
    },
  });

  async function handleInvite(values: InviteFormData) {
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
        assessmentId: Number(values.assessmentId),
        candidateId: Number(values.candidateId),
        ...(values.expiresAt && {
          expiresAt: new Date(values.expiresAt).toISOString(),
        }),
      };

      const response = await fetch(`${API_URL}/invitations`, {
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
      reset({
        assessmentId: values.assessmentId,
        candidateId: "",
        expiresAt: "",
      });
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
              Invite Candidates
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Send an invitation for an assessment.
            </p>

            <form onSubmit={handleSubmit(handleInvite)} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">Assessment ID</label>
                <input
                  {...register("assessmentId")}
                  type="number"
                  min="1"
                  placeholder="Enter assessment ID"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 text-white outline-none focus:border-cyan-400"
                />
                {errors.assessmentId && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.assessmentId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block mb-2 font-medium">Candidate ID</label>
                <input
                  {...register("candidateId")}
                  type="number"
                  min="1"
                  placeholder="Enter candidate ID"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.candidateId && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.candidateId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Invitation Expiry (Optional)
                </label>
                <input
                  {...register("expiresAt")}
                  type="datetime-local"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.expiresAt && (
                  <p className="text-red-400 text-sm mt-1">
                    {errors.expiresAt.message}
                  </p>
                )}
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
