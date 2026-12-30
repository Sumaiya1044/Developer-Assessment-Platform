
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { register as registerUser } from "../../../lib/auth";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    role: z.enum(["CANDIDATE", "COMPANY"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "CANDIDATE",
    },
  });

  async function handleRegister(values: RegisterFormData) {
    setMessage("");
    setLoading(true);

    try {
      const { confirmPassword, ...data } = values;
      const result = await registerUser(data);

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
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2d] p-5 sm:p-8">
        <h1 className="text-3xl font-bold">Create Account</h1>

        <p className="mt-2 text-slate-400">
          Register for Developer Assess
        </p>

        <form onSubmit={handleSubmit(handleRegister)} className="mt-7 space-y-5">
          <div>
            <input
              type="text"
              placeholder="Full Name"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <input
              type="email"
              placeholder="Email Address"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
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

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 pr-20"
              {...register("confirmPassword")}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-400"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>

            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-400">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Register As
            </label>

            <select
              className="w-full rounded-lg border border-white/10 bg-[#080d19] p-3 text-white"
              {...register("role")}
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
