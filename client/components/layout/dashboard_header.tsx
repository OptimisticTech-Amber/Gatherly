"use client";

import { Menu, LogOut, UserCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { useAuthStore } from "@/store/store_auth";
import {
  getCurrentOrganization,
  logoutOrganization,
} from "@/services/auth_services";

interface HeaderProps {
  onMenuClick: () => void;
  menuOpen: boolean;
}

function getPageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/events") return "My Events";
  if (pathname === "/events/create") return "Create Event";
  if (pathname === "/settings") return "Settings";
  if (pathname.endsWith("/participants")) return "Participants";
  if (pathname.endsWith("/landing-page")) return "Landing Page";
  if (pathname.endsWith("/ticket")) return "Ticket Categories";
  if (pathname.endsWith("/preview")) return "Event Preview";
  if (pathname.endsWith("/edit")) return "Edit Event";
  if (pathname.startsWith("/events/")) return "Event Details";
  return "Workspace";
}

export default function DashboardHeader({
  onMenuClick,
  menuOpen,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const organization = useAuthStore((state) => state.organization);
  const setOrganization = useAuthStore((state) => state.setOrganization);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (organization) return;

    let active = true;

    getCurrentOrganization()
      .then((currentOrganization) => {
        if (active) setOrganization(currentOrganization);
      })
      .catch(() => {
        if (active) toast.error("Unable to load organization details");
      });

    return () => {
      active = false;
    };
  }, [organization, setOrganization]);

  const handleLogout = async () => {
    try {
      await logoutOrganization();
    } catch {
      toast.error("Could not contact the server. Ending local session.");
    } finally {
      logout();
      router.replace("/login");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-sidebar-border bg-sidebar px-5 md:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open navigation"
          aria-controls="dashboard-sidebar"
          aria-expanded={menuOpen}
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="font-semibold text-slate-100">
            {getPageTitle(pathname)}
          </h2>
          <p className="text-xs text-slate-500">Gatherly workspace</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold">
            {organization?.name || "Organization"}
          </p>
          <p className="text-xs text-slate-500">{organization?.email}</p>
        </div>

        <UserCircle size={34} className="text-slate-400" />

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Log out"
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          <LogOut size={16} />
          <span className="hidden sm:block">Logout</span>
        </button>
      </div>
    </header>
  );
}
