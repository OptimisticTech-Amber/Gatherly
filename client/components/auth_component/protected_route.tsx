"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { refreshAccessToken } from "@/services/auth_services";
import { useAuthStore } from "@/store/store_auth";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const logout = useAuthStore((state) => state.logout);
  const [checkingAuth, setCheckingAuth] = useState(!isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      setCheckingAuth(false);
      return;
    }

    let active = true;
    setCheckingAuth(true);

    refreshAccessToken()
      .then((accessToken) => {
        if (active) setAccessToken(accessToken);
      })
      .catch(() => {
        if (active) {
          logout();
          router.replace("/login");
        }
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, logout, router, setAccessToken]);

  if (checkingAuth || !isAuthenticated) {
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center text-sm text-muted-foreground"
      >
        Checking your session...
      </div>
    );
  }

  return children;
}
