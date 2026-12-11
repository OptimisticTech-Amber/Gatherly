"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Users,
  Plus,
  ArrowUpRight,
  CalendarCheck,
} from "lucide-react";
import { toast } from "sonner";

import { getDashboardOverview } from "@/services/dashboard_services";
import type {
  DashboardOverview,
  DashboardEvent,
  DashboardRegistration,
} from "@/types";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardOverview | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getDashboardOverview();
        setDashboard(data);
      } catch {
        toast.error("Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold">Unable to load dashboard</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  const { stats, upcomingEvents, pastEvents, recentRegistrations } = dashboard;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's an overview of your events and registrations.
          </p>
        </div>

        <Link
          href="/events/create"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-black"
        >
          <Plus size={17} />
          Create Event
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Events"
          value={stats.totalEvents}
          icon={<CalendarDays size={20} />}
          description="All your events"
        />

        <StatCard
          title="Published Events"
          value={stats.publishedEvents}
          icon={<CalendarCheck size={20} />}
          description="Currently published"
        />

        <StatCard
          title="Draft Events"
          value={stats.draftEvents}
          icon={<Clock size={20} />}
          description="Not yet published"
        />

        <StatCard
          title="Confirmed Registrations"
          value={stats.confirmedRegistrations}
          icon={<Users size={20} />}
          description="Successful registrations"
        />
      </div>

      {/* Registration summary */}
      <div className="rounded-xl border bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Registration Overview</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Overall registration status across your events.
            </p>
          </div>
          <CheckCircle2 className="text-green-600" size={22} />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Confirmed</p>
            <p className="mt-1 text-2xl font-bold">
              {stats.confirmedRegistrations}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Cancelled</p>
            <p className="mt-1 text-2xl font-bold">
              {stats.cancelledRegistrations}
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming events */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Upcoming Events</h2>
            <p className="text-sm text-muted-foreground">
              Your next scheduled events.
            </p>
          </div>

          <Link
            href="/events"
            className="flex items-center gap-1 text-sm font-medium text-primary"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <EmptyState
            title="No upcoming events"
            description="Create an event to get started."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((event: any) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* Recent registrations */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Recent Registrations</h2>
          <p className="text-sm text-muted-foreground">
            The latest people who registered for your events.
          </p>
        </div>

        {recentRegistrations.length === 0 ? (
          <EmptyState
            title="No registrations yet"
            description="Participant registrations will appear here."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-muted-foreground">
                  <tr>
                    <th className="px-5 py-4 font-medium">Participant</th>
                    <th className="px-5 py-4 font-medium">Event</th>
                    <th className="px-5 py-4 font-medium">Ticket</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4" />
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {recentRegistrations.map((registration: any) => (
                    <RegistrationRow
                      key={registration.id}
                      registration={registration}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Past events */}
      {pastEvents.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Past Events</h2>
            <p className="text-sm text-muted-foreground">
              Events that have already taken place.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pastEvents.map((event: any) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="rounded-lg bg-gray-100 p-2">{icon}</div>
      </div>

      <p className="mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function EventCard({ event }: { event: DashboardEvent }) {
  const capacity =
    event.maxRegistrations && event.maxRegistrations > 0
      ? `${event.registrationsCount} / ${event.maxRegistrations}`
      : `${event.registrationsCount} registered`;

  return (
    <div className="rounded-xl border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">
            {event.category ?? "Event"}
          </p>
          <h3 className="mt-1 font-semibold">{event.name}</h3>
        </div>

        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs">
          {event.status}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
        <p>
          <CalendarDays className="mr-2 inline" size={15} />
          {new Date(event.startAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>

        <p>
          <Users className="mr-2 inline" size={15} />
          {capacity}
        </p>
      </div>

      <Link
        href={`/events/${event.id}/edit`}
        className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary"
      >
        Manage Event <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}

function RegistrationRow({
  registration,
}: {
  registration: DashboardRegistration;
}) {
  return (
    <tr>
      <td className="px-5 py-4">
        <p className="font-medium">{registration.participantName}</p>
        <p className="text-xs text-muted-foreground">{registration.email}</p>
      </td>

      <td className="px-5 py-4">{registration.event?.name ?? "—"}</td>

      <td className="px-5 py-4">{registration.ticketCategory?.name ?? "—"}</td>

      <td className="px-5 py-4">
        {new Date(registration.createdAt).toLocaleDateString("en-IN")}
      </td>

      <td className="px-5 py-4">
        <span
          className={`rounded-full px-2.5 py-1 text-xs ${
            registration.status === "CONFIRMED"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {registration.status}
        </span>
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/events/${registration.event.id}/participants`}
          className="text-sm font-medium text-primary"
        >
          View
        </Link>
      </td>
    </tr>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed bg-white p-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
