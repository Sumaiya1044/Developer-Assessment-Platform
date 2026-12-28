
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

interface Company {
  id: number;
  ownerId: number;
  name: string;
  description?: string | null;
  industry?: string | null;
  website?: string | null;
  createdAt?: string;
  owner?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      const response = await fetch(`${API_URL}/companies/admin`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load companies",
        );
      }

      setCompanies(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const filteredCompanies = companies.filter((company) => {
    const query = search.toLowerCase();

    return (
      company.name?.toLowerCase().includes(query) ||
      company.industry?.toLowerCase().includes(query) ||
      company.owner?.name?.toLowerCase().includes(query) ||
      company.owner?.email?.toLowerCase().includes(query) ||
      String(company.id).includes(query)
    );
  });

  return (
    <DashboardGuard allowedRole="ADMIN">
      <div className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <Link
                href="/admin/dashboard"
                className="text-sm text-blue-400 hover:text-blue-300 mb-3 inline-block"
              >
                ← Back to Dashboard
              </Link>

              <h1 className="text-2xl sm:text-3xl font-bold">
                Companies Management
              </h1>

              <p className="text-gray-400 mt-2">
                View and manage registered companies.
              </p>
            </div>

            <button
              onClick={fetchCompanies}
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg font-medium transition"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-gray-400 text-sm">
                Total Companies
              </p>
              <h2 className="text-3xl font-bold mt-2">
                {companies.length}
              </h2>
            </div>

            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-gray-400 text-sm">
                Showing Companies
              </p>
              <h2 className="text-3xl font-bold mt-2">
                {filteredCompanies.length}
              </h2>
            </div>

            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-gray-400 text-sm">
                Industries
              </p>
              <h2 className="text-3xl font-bold mt-2">
                {
                  new Set(
                    companies
                      .map((company) => company.industry)
                      .filter(Boolean),
                  ).size
                }
              </h2>
            </div>
          </div>

          {/* Search */}
          <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5 mb-6">
            <label className="block text-sm text-gray-400 mb-2">
              Search Companies
            </label>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, industry, owner, email or ID..."
              className="w-full bg-[#080d19] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6">
              {error}
            </div>
          )}

          {/* Companies Table */}
          <div className="bg-[#111a2d] border border-white/10 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-white/10">
              <h2 className="text-lg font-semibold">
                Registered Companies
              </h2>
            </div>

            {loading ? (
              <div className="p-10 text-center text-gray-400">
                Loading companies...
              </div>
            ) : filteredCompanies.length === 0 ? (
              <div className="p-10 text-center text-gray-400">
                No companies found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-sm text-left">
                  <thead className="bg-[#1a2740] text-gray-300">
                    <tr>
                      <th className="px-5 py-4">ID</th>
                      <th className="px-5 py-4">Company</th>
                      <th className="px-5 py-4">Industry</th>
                      <th className="px-5 py-4">Owner</th>
                      <th className="px-5 py-4">Website</th>
                      <th className="px-5 py-4">Registered</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCompanies.map((company) => (
                      <tr
                        key={company.id}
                        className="border-t border-white/10 hover:bg-white/[0.03] transition"
                      >
                        <td className="px-5 py-4 text-gray-400">
                          #{company.id}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">
                            {company.name}
                          </p>
                          <p className="text-gray-500 text-xs mt-1 max-w-xs truncate">
                            {company.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-300">
                          {company.industry || "Not specified"}
                        </td>

                        <td className="px-5 py-4">
                          {company.owner ? (
                            <>
                              <p className="text-white">
                                {company.owner.name}
                              </p>
                              <p className="text-gray-400 text-xs mt-1">
                                {company.owner.email}
                              </p>
                            </>
                          ) : (
                            <span className="text-gray-500">
                              Owner unavailable
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300"
                            >
                              Visit Website
                            </a>
                          ) : (
                            <span className="text-gray-500">
                              Not provided
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-gray-400">
                          {company.createdAt
                            ? new Date(
                                company.createdAt,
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
