"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api";

type Question = {
  id: number;
  title: string;
  type: string;
  description: string;
  marks: number;
};

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [message, setMessage] = useState("Loading questions...");

  useEffect(() => {
    async function loadQuestions() {
      try {
        const token = localStorage.getItem("accessToken");
      const response = await fetch(
          `${API_URL}/v1/assessments/1/problems`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load questions");
        }

        const list = Array.isArray(data.data)
          ? data.data
          : data.data?.questions || [];

        setQuestions(list);
        setMessage(list.length ? "" : "No questions added yet.");
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Failed to load questions."
        );
      }
    }

    loadQuestions();
  }, []);

  return (
    <DashboardGuard allowedRole="COMPANY">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-10">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/company/dashboard"
            className="text-cyan-400 hover:text-cyan-300 mb-6 inline-block"
          >
            ← Back to Dashboard
          </Link>

          <div className="rounded-xl border border-white/10 bg-[#111a2d] p-4 sm:p-6 md:p-8">
            <h1 className="text-3xl font-bold text-cyan-400">
              Question List
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
              Questions added to Assessment ID 1.
            </p>

            {message && (
              <p className="text-slate-300">{message}</p>
            )}

            <div className="space-y-4">
              {questions.map((question) => (
                <div
                  key={question.id}
                  className="rounded-lg border border-white/10 bg-[#080d19] p-5"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                      {question.title}
                    </h2>
                    <span className="text-cyan-400">
                      {question.type}
                    </span>
                  </div>

                  <p className="text-slate-400 mt-3">
                    {question.description}
                  </p>

                  <p className="text-slate-300 mt-3">
                    Question ID: {question.id} | Marks: {question.marks}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/company/assessments/manage-questions"
              className="inline-block mt-6 rounded-lg bg-cyan-600 hover:bg-cyan-500 px-5 py-3 font-semibold"
            >
              Add Another Question
            </Link>
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}
