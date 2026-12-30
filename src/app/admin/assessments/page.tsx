"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardGuard from "@/components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

interface Assessment {
  id: number;
  title: string;
  description?: string;
  status: string;
  duration?: number;
  durationMinutes?: number;
  price?: number;
  createdAt?: string;
  company?: {
    id: number;
    name: string;
    industry?: string;
  } | null;
}

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [savingPriceId, setSavingPriceId] = useState<number | null>(null);

  const fetchAssessments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setError("Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/assessments/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load assessments");
      }

      setAssessments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading assessments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);

  const handleEditPrice = (assessment: Assessment) => {
    setError("");
    setEditingPriceId(assessment.id);
    setPriceInput(String(assessment.price ?? 0));
  };

  const handleCancelPrice = () => {
    setEditingPriceId(null);
    setPriceInput("");
    setError("");
  };

  const handleSavePrice = async (assessmentId: number) => {
    const newPrice = Number(priceInput);

    if (
      priceInput.trim() === "" ||
      !Number.isFinite(newPrice) ||
      newPrice < 0
    ) {
      setError("Please enter a valid price (0 or greater).");
      return;
    }

    try {
      setSavingPriceId(assessmentId);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/assessments/${assessmentId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            price: newPrice,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update assessment price.");
      }

      setEditingPriceId(null);
      setPriceInput("");

      await fetchAssessments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating price."
      );
    } finally {
      setSavingPriceId(null);
    }
  };

  const filteredAssessments = useMemo(() => {
    return assessments.filter((assessment) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        assessment.title?.toLowerCase().includes(searchText) ||
        assessment.company?.name?.toLowerCase().includes(searchText) ||
        String(assessment.id).includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        assessment.status?.toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [assessments, search, statusFilter]);

  const draftCount = assessments.filter(
    (item) => item.status?.toUpperCase() === "DRAFT"
  ).length;

  const publishedCount = assessments.filter(
    (item) => item.status?.toUpperCase() === "PUBLISHED"
  ).length;

  return (
    <DashboardGuard allowedRole="ADMIN">
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Link
                href="/admin/dashboard"
                className="mb-3 inline-block text-sm font-medium text-blue-600 hover:underline"
              >
                ← Back to Dashboard
              </Link>

              <h1 className="text-3xl font-bold text-gray-900">
                Assessment Management
              </h1>

              <p className="mt-2 text-gray-600">
                View and monitor all platform assessments.
              </p>
            </div>

            <button
              onClick={fetchAssessments}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total Assessments</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {assessments.length}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Draft Assessments</p>
              <p className="mt-2 text-3xl font-bold text-yellow-600">
                {draftCount}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Published Assessments</p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {publishedCount}
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by assessment or company..."
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 sm:flex-1"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="border-b px-5 py-4">
              <h2 className="font-semibold text-gray-900">
                All Assessments ({filteredAssessments.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-10 text-center text-gray-500">
                Loading assessments...
              </div>
            ) : filteredAssessments.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                No assessments found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-5 py-4">Assessment</th>
                      <th className="px-5 py-4">Company</th>
                      <th className="px-5 py-4">Duration</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Created</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredAssessments.map((assessment) => (
                      <tr key={assessment.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {assessment.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            ID: {assessment.id}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {assessment.company?.name || "N/A"}
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {assessment.durationMinutes ??
                            assessment.duration ??
                            "N/A"}{" "}
                          min
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {editingPriceId === assessment.id ? (
                            <div className="flex min-w-[190px] flex-col gap-2">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={priceInput}
                                onChange={(e) => setPriceInput(e.target.value)}
                                disabled={savingPriceId === assessment.id}
                                className="w-28 rounded-md border border-gray-300 px-2 py-1.5 outline-none focus:border-blue-500"
                                placeholder="Enter price"
                              />

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSavePrice(assessment.id)
                                  }
                                  disabled={savingPriceId === assessment.id}
                                  className="rounded bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  {savingPriceId === assessment.id
                                    ? "Saving..."
                                    : "Save"}
                                </button>

                                <button
                                  type="button"
                                  onClick={handleCancelPrice}
                                  disabled={savingPriceId === assessment.id}
                                  className="rounded bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-300 disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <span>
                                {Number(assessment.price || 0) === 0
                                  ? "Free"
                                  : `৳${assessment.price}`}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleEditPrice(assessment)}
                                className="rounded bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100"
                              >
                                Edit
                              </button>
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              assessment.status?.toUpperCase() === "PUBLISHED"
                                ? "bg-green-100 text-green-700"
                                : assessment.status?.toUpperCase() === "DRAFT"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {assessment.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {assessment.createdAt
                            ? new Date(
                                assessment.createdAt
                              ).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardGuard>
  );
}