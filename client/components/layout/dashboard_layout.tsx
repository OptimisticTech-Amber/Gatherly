"use client";

import { Suspense, useState } from "react";

import DashboardSidebar from "./dashboard_sidebar";
import DashboardHeader from "./dashboard_header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative isolate flex min-h-screen bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#F7374F]/20 blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-[#C0FF02]/10 blur-3xl" />
      </div>
      <Suspense
        fallback={
          <aside
            aria-hidden="true"
            className="hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block"
          />
        }
      >
        <DashboardSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="sticky top-0 z-30 h-20 shrink-0 border-b border-sidebar-border bg-sidebar"
            />
          }
        >
          <DashboardHeader
            onMenuClick={() => setSidebarOpen(true)}
            menuOpen={sidebarOpen}
          />
        </Suspense>

        <main className="flex-1 p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
