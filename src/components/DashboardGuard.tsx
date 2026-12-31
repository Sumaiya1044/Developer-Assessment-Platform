"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath, type UserRole } from "../../lib/auth";
import { useAuthStore } from "../store/authStore";

export default function DashboardGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    initializeAuth();

    const { token, role } = useAuthStore.getState();

    if (!token || !role) {
      router.replace("/login");
      return;
    }

    if (role === "ADMIN" || role === allowedRole) {
      setAllowed(true);
    } else {
      router.replace(getDashboardPath(role));
    }
  }, [allowedRole, initializeAuth, router]);

  if (!allowed) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">Checking access...</p>
      </main>
    );
  }

  return <>{children}</>;
}
