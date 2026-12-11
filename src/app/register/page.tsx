"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "../../../lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<"CANDIDATE" | "COMPANY">("CANDIDATE");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name,
        email,
        password,
        role,
      });

      if (!result.success) {
        setMessage(result.message || "Registration failed.");
        return;
      }

      alert("Registration successful! Please login.");
      router.replace("/login");
    } catch {
      setMessage("Server connection failed. আবার চেষ্টা করো।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2d] p-8">
        <h1 className="text-3xl font-bold">Create Account</h1>

        <p className="mt-2 text-slate-400">
          Register for Developer Assess
        </p>

        <form onSubmit={handleRegister} className="mt-7 space-y-5">
          <input
            type="text"
            placeholder="Full Name"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email Address"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 pr-20"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-400"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 pr-20"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-400"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Register As
            </label>

            <select
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 text-white"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "CANDIDATE" | "COMPANY")
              }
            >
              <option value="CANDIDATE">Candidate</option>
              <option value="COMPANY">Company</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-sm text-red-400">{message}</p>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-400">
            Login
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
