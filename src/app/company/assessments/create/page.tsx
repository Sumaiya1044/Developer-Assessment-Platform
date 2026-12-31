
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

const assessmentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(5000, "Description is too long"),
  durationMinutes: z.coerce.number().int().min(1, "Duration must be at least 1 minute"),
  passingScore: z.coerce.number().int().min(0, "Passing score cannot be negative"),
  maxAttempts: z.coerce.number().int().min(1, "Maximum attempts must be at least 1"),
  price: z.coerce.number().int().min(0, "Price cannot be negative"),
});

type AssessmentFormInput = z.input<typeof assessmentSchema>;
type AssessmentFormData = z.output<typeof assessmentSchema>;

export default function CreateAssessmentPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssessmentFormInput, unknown, AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      title: "",
      description: "",
      durationMinutes: 60,
      passingScore: 60,
      maxAttempts: 1,
      price: 0,
    },
  });

  async function handleCreateAssessment(values: AssessmentFormData) {
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/assessments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          companyId: 1,
          ...values,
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
      reset();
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
              Create Assessment
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Create a new assessment for your candidates.
            </p>

            <form onSubmit={handleSubmit(handleCreateAssessment)} className="space-y-5">
              <div>
                <label className="block mb-2 font-medium">Assessment Title</label>
                <input
                  {...register("title")}
                  type="text"
                  placeholder="Enter assessment title"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.title && <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block mb-2 font-medium">Description</label>
                <textarea
                  {...register("description")}
                  rows={4}
                  placeholder="Describe this assessment"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.description && <p className="text-red-400 text-sm mt-1">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block mb-2 font-medium">Duration (Minutes)</label>
                <input
                  {...register("durationMinutes")}
                  type="number"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.durationMinutes && <p className="text-red-400 text-sm mt-1">{errors.durationMinutes.message}</p>}
              </div>

              <div>
                <label className="block mb-2 font-medium">Passing Score</label>
                <input
                  {...register("passingScore")}
                  type="number"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.passingScore && <p className="text-red-400 text-sm mt-1">{errors.passingScore.message}</p>}
              </div>

              <div>
                <label className="block mb-2 font-medium">Maximum Attempts</label>
                <input
                  {...register("maxAttempts")}
                  type="number"
                  className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400"
                />
                {errors.maxAttempts && <p className="text-red-400 text-sm mt-1">{errors.maxAttempts.message}</p>}
              </div>

              <div>
                <label className="block mb-2 font-medium">Assessment Price (৳)</label>
                <input {...register("price")} type="number" min="0" step="1" placeholder="0 = Free Assessment" className="w-full rounded-lg bg-[#080d19] border border-white/10 p-3 outline-none focus:border-cyan-400" />
                {errors.price && <p className="text-red-400 text-sm mt-1">{errors.price.message}</p>}
                <p className="text-slate-400 text-sm mt-1">Enter 0 for Free Trial or enter a price for Paid Assessment.</p>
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
