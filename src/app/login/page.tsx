
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "../../store/authStore";
import {
  login, demoLogin,
  getDashboardPath,
  type UserRole,
} from "../../../lib/auth";

const loginSchema = z.object({
  email: z.string().email("correct Email Address "),
  password: z.string().min(1, "Password "),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function handleLogin(values: LoginFormData) {
    setMessage("");
    setLoading(true);

    try {
      const result = await login(values);

      if (!result.success) {
        setMessage(result.message || "Login failed");
        return;
      }

      const token = result.data?.accessToken;
      const role = (
        result.data?.user?.role || result.data?.role
      )?.toUpperCase();

      if (!token) {
        setMessage("Access token not found");
        return;
      }

      if (!["ADMIN", "COMPANY", "CANDIDATE"].includes(role)) {
        setMessage("Invalid user role.");
        return;
      }

      setAuth(token, role as UserRole);
      router.replace(getDashboardPath(role as UserRole));
    } catch {
      setMessage("Server connection failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(role: UserRole) {
    setMessage("");
    setLoading(true);
    try {
      const result = await demoLogin(role);
      if (!result.success) {
        setMessage(result.message || "Demo login failed");
        return;
      }
      const token = result.data?.accessToken;
      if (!token) { setMessage("Access token not found"); return; }
      setAuth(token, role);
      router.replace(getDashboardPath(role));
    } catch {
      setMessage("Demo login connection failed.");
    } finally {
      setLoading(false);
    }
  }


  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2d] p-5 sm:p-8">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        <p className="mt-2 text-slate-400">Login to Developer Assess</p>

        <form onSubmit={handleSubmit(handleLogin)} className="mt-7 space-y-5">
          <div>
            <input
              type="email"
              placeholder="Email Address"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 pr-20"
              {...register("password")}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-400"
            >
              {showPassword ? "Hide" : "Show"}
            </button>

            {errors.password && (
              <p className="mt-1 text-sm text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-4 space-y-3">
          <button type="button" onClick={() => handleDemoLogin("ADMIN")} disabled={loading} className="w-full rounded-lg border border-cyan-400 p-3 font-semibold text-cyan-400 hover:bg-cyan-400/10 disabled:opacity-50">Demo Login as Admin</button>
          <button type="button" onClick={() => handleDemoLogin("COMPANY")} disabled={loading} className="w-full rounded-lg border border-purple-400 p-3 font-semibold text-purple-400 hover:bg-purple-400/10 disabled:opacity-50">Demo Login as Company</button>
          <button type="button" onClick={() => handleDemoLogin("CANDIDATE")} disabled={loading} className="w-full rounded-lg border border-green-400 p-3 font-semibold text-green-400 hover:bg-green-400/10 disabled:opacity-50">Demo Login as Candidate</button>
        </div>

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
