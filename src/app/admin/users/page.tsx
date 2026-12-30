"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardGuard from "../../../components/DashboardGuard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

type UserRole = "ADMIN" | "COMPANY" | "CANDIDATE";

interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/users/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users.");
      }

      setUsers(data.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function updateRole(userId: number, role: UserRole) {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${role}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(userId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("accessToken");

      const response = await fetch(
        `${API_URL}/users/admin/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user role.");
      }

      setUsers((previous) =>
        previous.map((user) =>
          user.id === userId ? data.data : user
        )
      );

      setSuccess("User role updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase()) ||
      String(user.id).includes(search);

    const matchesRole =
      roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <DashboardGuard allowedRole="ADMIN">
      <main className="min-h-screen bg-[#080d19] text-white p-4 sm:p-6 md:p-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-blue-400">
                Users Management
              </h1>
              <p className="text-slate-400 mt-2">
                View and manage registered users.
              </p>
            </div>

            <Link
              href="/admin/dashboard"
              className="bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-lg"
            >
              Back to Dashboard
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 mb-8">
            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-slate-400">Total Users</p>
              <h2 className="text-3xl font-bold mt-2">{users.length}</h2>
            </div>

            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-slate-400">Companies</p>
              <h2 className="text-3xl font-bold mt-2">
                {users.filter((user) => user.role === "COMPANY").length}
              </h2>
            </div>

            <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5">
              <p className="text-slate-400">Candidates</p>
              <h2 className="text-3xl font-bold mt-2">
                {users.filter((user) => user.role === "CANDIDATE").length}
              </h2>
            </div>
          </div>

          <div className="bg-[#111a2d] border border-white/10 rounded-xl p-5 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or ID..."
                className="flex-1 bg-[#080d19] border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
              />

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-[#080d19] border border-white/10 rounded-lg px-4 py-3"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">Admin</option>
                <option value="COMPANY">Company</option>
                <option value="CANDIDATE">Candidate</option>
              </select>

              <button
                onClick={fetchUsers}
                className="bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-lg"
              >
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <p className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-5">
              {error}
            </p>
          )}

          {success && (
            <p className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg mb-5">
              {success}
            </p>
          )}

          <div className="bg-[#111a2d] border border-white/10 rounded-xl overflow-x-auto">
            {loading ? (
              <p className="text-center text-slate-400 p-10">
                Loading users...
              </p>
            ) : (
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-[#1a2740] text-slate-300">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Manage Role</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-white/10"
                    >
                      <td className="p-4">{user.id}</td>
                      <td className="p-4">{user.name || "—"}</td>
                      <td className="p-4">{user.email}</td>
                      <td className="p-4">{user.role}</td>
                      <td className="p-4">
                        {user.role === "ADMIN" ? (
                          <span className="text-slate-500">
                            Protected
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            disabled={updatingId === user.id}
                            onChange={(e) =>
                              updateRole(
                                user.id,
                                e.target.value as UserRole
                              )
                            }
                            className="bg-[#080d19] border border-white/10 rounded-lg px-3 py-2 disabled:opacity-50"
                          >
                            <option value="COMPANY">COMPANY</option>
                            <option value="CANDIDATE">CANDIDATE</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center text-slate-400 p-8"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </DashboardGuard>
  );
}