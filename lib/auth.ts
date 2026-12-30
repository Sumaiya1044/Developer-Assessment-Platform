const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://devassess-backend.onrender.com/api/v1";

export type UserRole = "ADMIN" | "COMPANY" | "CANDIDATE";

export async function register(data: {
  name: string;
  email: string;
  password: string;
  role: "CANDIDATE" | "COMPANY";
}) {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
}

export async function login(data: {
  email: string;
  password: string;
}) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
}

export async function demoLogin(role: UserRole) {
  const response = await fetch(`${API_URL}/auth/demo-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, password: "DevAssessDemo2026!" }),
  });
  return response.json();
}

export function saveAuth(token: string, role: UserRole) {
  localStorage.setItem("accessToken", token);
  localStorage.setItem("userRole", role);
}

export function getAuthRole(): UserRole | null {
  return localStorage.getItem("userRole") as UserRole | null;
}

export function getDashboardPath(role: UserRole): string {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "COMPANY") return "/company/dashboard";
  if (role === "CANDIDATE") return "/candidate/dashboard";

  return "/login";
}

export function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("userRole");
}
