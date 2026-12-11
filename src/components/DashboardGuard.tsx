"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthRole, getDashboardPath, type UserRole } from "../../lib/auth";

export default function DashboardGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const role = getAuthRole();

    if (!token || !role) {
      router.replace("/login");
      return;
    }

    if (role === "ADMIN" || role === allowedRole) {
      setAllowed(true);
    } else {
      router.replace(getDashboardPath(role));
    }
  }, [allowedRole, router]);

  if (!allowed) {
    return <p className="p-8 text-white">Loading...</p>;
  }

  return <>{children}</>;
}
