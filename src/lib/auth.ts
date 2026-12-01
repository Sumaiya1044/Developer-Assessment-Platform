export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export type User = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "COMPANY" | "CANDIDATE";
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

export async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Login failed");
  }

  const data = result.data?.data ?? result.data;

  if (!data?.accessToken || !data?.refreshToken || !data?.user) {
    throw new Error("Invalid login response from server");
  }

  return data as AuthResponse;
}

export function saveAuth(data: AuthResponse) {
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("user", JSON.stringify(data.user));
}

export function getDashboardPath(role: User["role"]) {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "COMPANY":
      return "/company/dashboard";
    case "CANDIDATE":
      return "/candidate/dashboard";
    default:
      return "/login";
  }
}
