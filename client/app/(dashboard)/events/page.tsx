"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  CalendarDays,
  MapPin,
  Users,
  Trash2,
  ExternalLink,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";

import { getEvents, deleteEvent, type Event } from "@/services/event_services";
import BackButton from "@/components/ui/back_button";

type EventStatus = "ALL" | "DRAFT" | "PUBLISHED" | "CANCELLED";

const statusStyles: Record<string, string> = {
  DRAFT: "bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/20",
  PUBLISHED:
    "bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20",
  CANCELLED: "bg-rose-400/10 text-rose-300 ring-1 ring-inset ring-rose-400/20",
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<EventStatus>("ALL");
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getEvents({
        search: search || undefined,
        status: status === "ALL" ? undefined : status,
        page: 1,
        limit: 50,
      });

      // Supports either a direct array or a paginated response.
      setEvents(Array.isArray(result) ? result : (result.events ?? []));
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load events");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchEvents]);

  const handleDelete = async (event: Event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`,
    );

    if (!confirmed) return;

    try {
      await deleteEvent(event.id);
      toast.success("Event deleted successfully");
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to delete event");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <BackButton fallbackHref="/dashboard" className="mb-4" />
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C0FF02]">
            Your workspace
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My Events
          </h1>
          <p className="mt-2 text-slate-400">
            Create, manage, and track all your events in one place.
          </p>
        </div>

        <Link
          href="/events/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C0FF02] px-5 py-3 font-semibold text-black shadow-[0_0_24px_rgba(192,255,2,0.14)] transition hover:-translate-y-0.5 hover:bg-[#a9e600]"
        >
          <Plus size={18} />
          Create Event
        </Link>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.8)] sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events..."
            aria-label="Search events"
            className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-slate-500 focus:border-[#C0FF02]/50 focus:ring-2 focus:ring-[#C0FF02]/10"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as EventStatus)}
          aria-label="Filter events by status"
          className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-[#C0FF02]/50"
        >
          <option value="ALL">All events</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Event list */}
      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-slate-400">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#C0FF02]" />
          Loading your events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C0FF02]/10">
            <CalendarDays className="text-[#C0FF02]" size={30} />
          </div>

          <h2 className="text-xl font-semibold text-white">No events found</h2>

          <p className="mt-2 text-slate-400">
            Try a different search or create your first event to get started.
          </p>

          <Link
            href="/events/create"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C0FF02] px-5 py-3 font-semibold text-black transition hover:bg-[#a9e600]"
          >
            <Plus size={18} />
            Create Event
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-[0_12px_40px_-24px_rgba(0,0,0,0.8)] transition duration-200 hover:-translate-y-1 hover:border-[#C0FF02]/25 hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95)]"
            >
              <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-[#C0FF02]/10 via-[#171b1e] to-[#111416]">
                <div className="absolute -right-8 -top-14 h-40 w-40 rounded-full bg-[#C0FF02]/[0.07] blur-2xl transition group-hover:bg-[#C0FF02]/[0.12]" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/20 text-[#C0FF02] shadow-lg">
                  <CalendarDays size={27} />
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-semibold leading-snug text-white">
                    {event.name}
                  </h2>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide ${statusStyles[event.status]}`}
                  >
                    {event.status}
                  </span>
                </div>

                <p className="text-sm text-slate-500">
                  {event.category || "Uncategorized"}
                </p>

                <div className="space-y-2.5 text-sm text-slate-400">
                  <div className="flex items-center gap-2">
                    <CalendarDays
                      size={16}
                      className="shrink-0 text-slate-500"
                    />
                    {formatDate(event.startAt)}
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="shrink-0 text-slate-500" />
                    {event.venue || event.mode}
                  </div>

                  <div className="flex items-center gap-2">
                    <Users size={16} className="shrink-0 text-slate-500" />
                    {event.registrationsCount}
                    {event.maxRegistrations
                      ? ` / ${event.maxRegistrations}`
                      : ""}{" "}
                    registrations
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <Link
                    href={`/events/${event.id}/edit`}
                    className="text-sm font-semibold text-[#C0FF02] transition hover:text-[#d4ff5f]"
                  >
                    Manage event
                  </Link>
                  <Link
                    href={`/events/${event.id}/tickets`}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <Ticket size={18} />
                    Manage tickets
                  </Link>

                  <Link href={`/events/${event.id}/landing-page`}>
                    Customize Landing Page
                  </Link>
                  <Link href={`/events/${event.id}/participants`}>
                    Manage Participants
                  </Link>
                  <div className="flex items-center gap-3">
                    {event.status === "PUBLISHED" && (
                      <Link
                        href={`/event/${event.slug}`}
                        target="_blank"
                        aria-label="View public event"
                        className="text-slate-500 transition hover:text-white"
                      >
                        <ExternalLink size={18} />
                      </Link>
                    )}

                    <button
                      onClick={() => handleDelete(event)}
                      aria-label="Delete event"
                      className="rounded-md p-1 text-rose-400 transition hover:bg-rose-400/10 hover:text-rose-300"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
