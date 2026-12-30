"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

type PaymentStatus =
  | "LOADING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "PENDING"
  | "ERROR";

export default function PaymentResultPage() {
  const [status, setStatus] = useState<PaymentStatus>("LOADING");
  const [assessmentId, setAssessmentId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function verifyPayment() {
      const params = new URLSearchParams(window.location.search);
      const paymentId = Number(params.get("paymentId"));

      if (!Number.isInteger(paymentId) || paymentId <= 0) {
        setStatus("ERROR");
        setMessage("Payment information is missing.");
        return;
      }

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setStatus("ERROR");
        setMessage("Please log in to verify your payment.");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/payments/${paymentId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not verify payment status."
          );
        }

        const payment = data.data;
        setAssessmentId(Number(payment.assessmentId) || null);

        if (payment.status === "PAID") {
          setStatus("PAID");
        } else if (payment.status === "FAILED") {
          setStatus("FAILED");
        } else if (payment.status === "CANCELLED") {
          setStatus("CANCELLED");
        } else {
          setStatus("PENDING");
        }
      } catch (error) {
        setStatus("ERROR");
        setMessage(
          error instanceof Error
            ? error.message
            : "Payment verification failed."
        );
      }
    }

    verifyPayment();
  }, []);

  const heading = {
    LOADING: "Verifying Payment...",
    PAID: "Payment Successful!",
    FAILED: "Payment Failed",
    CANCELLED: "Payment Cancelled",
    PENDING: "Payment Pending",
    ERROR: "Unable to Verify Payment",
  }[status];

  const description = {
    LOADING: "Please wait while we verify your bKash transaction.",
    PAID: "Your bKash payment has been verified successfully.",
    FAILED: "Your payment could not be completed.",
    CANCELLED: "You cancelled the payment.",
    PENDING: "Your payment is not confirmed yet. Please check again later.",
    ERROR: message || "Something went wrong while checking your payment.",
  }[status];

  return (
    <DashboardGuard allowedRole="CANDIDATE">
      <main className="min-h-screen bg-[#080d19] text-white flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111a2d] p-8 text-center">
          <h1 className="text-3xl font-bold text-cyan-400">
            {heading}
          </h1>

          <p className="mt-5 text-slate-300">
            {description}
          </p>

          {status === "LOADING" && (
            <p className="mt-6 text-cyan-400">Please wait...</p>
          )}

          {status === "PAID" && assessmentId && (
            <Link
              href={`/candidate/assessments/${assessmentId}`}
              className="inline-block mt-8 rounded-lg bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
            >
              Start Assessment
            </Link>
          )}

          {status === "PAID" && !assessmentId && (
            <Link
              href="/candidate/dashboard"
              className="inline-block mt-8 rounded-lg bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500"
            >
              Go to Dashboard
            </Link>
          )}

          {(status === "FAILED" ||
            status === "CANCELLED" ||
            status === "ERROR" ||
            status === "PENDING") && (
            <Link
              href="/candidate/available-assessments"
              className="inline-block mt-8 rounded-lg bg-pink-600 px-6 py-3 font-semibold hover:bg-pink-500"
            >
              Back to Assessments
            </Link>
          )}
        </div>
      </main>
    </DashboardGuard>
  );
}
