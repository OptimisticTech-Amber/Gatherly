import { Suspense } from "react";

import DashboardLayout from "@/components/layout/dashboard_layout";
import ProtectedRoute from "@/components/auth_component/protected_route";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Suspense
          fallback={
            <div
              role="status"
              className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground"
            >
              Loading page...
            </div>
          }
        >
          {children}
        </Suspense>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
