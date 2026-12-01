"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login, saveAuth } from "../../../lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const result = await login({ email, password });

      if (!result.success) {
        setMessage(result.message || "Login failed");
        return;
      }

      const token = result.data?.accessToken;

      if (!token) {
        setMessage("Access token পাওয়া যায়নি।");
        return;
      }

      saveAuth(token);
      router.push("/");
    } catch {
      setMessage("Server connection failed. আবার চেষ্টা করো।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2d] p-8">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        <p className="mt-2 text-slate-400">Login to Developer Assess</p>

        <form onSubmit={handleLogin} className="mt-7 space-y-5">
          <input
            type="email"
            placeholder="Email Address"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-red-400">{message}</p>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link href="/register" className="text-blue-400">
            Register
          </Link>
        </p>

        <p className="mt-4 text-center">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">
            ← Back to Home
          </Link>
        </p>
      </div>
    </main>
  );
}
