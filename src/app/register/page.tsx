"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("Registration API এখনো connect করা হয়নি।");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2d] p-8">
        <h1 className="text-3xl font-bold">Create Account</h1>
        <p className="mt-2 text-slate-400">Join Developer Assess</p>

        <form onSubmit={handleRegister} className="mt-7 space-y-5">
          <input
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500"
          >
            Create Account
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-yellow-400">{message}</p>}

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-400">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
