"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import BackButton from "@/components/ui/back_button";

import {
  cancelRegistration,
  exportRegistrations,
  getRegistrationDetails,
  getRegistrations,
} from "@/services/registration_services";

import { getTickets } from "@/services/ticket_services";

import type { ParticipantRegistration, RegistrationFilters } from "@/types";

type TicketOption = {
  id: string;
  name: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export default function ParticipantsPage() {
  const params = useParams();
  const eventId = params.id as string;

  const [registrations, setRegistrations] = useState<ParticipantRegistration[]>(
    [],
  );

  const [tickets, setTickets] = useState<TicketOption[]>([]);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [ticketCategoryId, setTicketCategoryId] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [selectedParticipant, setSelectedParticipant] =
    useState<ParticipantRegistration | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadRegistrations = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);

        const filters: RegistrationFilters = {
          search: search.trim() || undefined,
          status: status as RegistrationFilters["status"],
          ticketCategoryId:
            ticketCategoryId === "ALL" ? undefined : ticketCategoryId,
          page,
          limit: 10,
        };

        const result = await getRegistrations(eventId, filters);

        setRegistrations(result.registrations ?? result.items ?? []);

        setPagination(
          result.pagination ?? {
            page,
            limit: 10,
            total: result.total ?? 0,
            totalPages: result.totalPages ?? 1,
          },
        );
      } catch {
        toast.error("Unable to load participants");
      } finally {
        setLoading(false);
      }
    },
    [eventId, search, status, ticketCategoryId],
  );

  useEffect(() => {
    if (!eventId) return;

    async function loadTickets() {
      try {
        const result = await getTickets(eventId);
        setTickets(Array.isArray(result) ? result : (result ?? []));
      } catch {
        toast.error("Unable to load ticket categories");
      }
    }

    loadTickets();
  }, [eventId]);

  useEffect(() => {
    if (!eventId) return;

    const timer = setTimeout(() => {
      loadRegistrations(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [eventId, search, status, ticketCategoryId, loadRegistrations]);

  const viewDetails = async (registrationId: string) => {
    try {
      setDetailsLoading(true);
      setSelectedParticipant(null);

      const result = await getRegistrationDetails(eventId, registrationId);

      setSelectedParticipant(result);
    } catch {
      toast.error("Unable to load participant details");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancel = async (registrationId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(registrationId);

      await cancelRegistration(eventId, registrationId);

      toast.success("Registration cancelled");

      setSelectedParticipant((current: any) =>
        current?.id === registrationId
          ? { ...current, status: "CANCELLED" }
          : current,
      );

      await loadRegistrations(pagination.page);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to cancel registration",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);

      await exportRegistrations(eventId, {
        search: search.trim() || undefined,
        status: status as RegistrationFilters["status"],
        ticketCategoryId:
          ticketCategoryId === "ALL" ? undefined : ticketCategoryId,
      });

      toast.success("CSV downloaded successfully");
    } catch {
      toast.error("Unable to export participants");
    } finally {
      setExporting(false);
    }
  };

  const confirmedCount = registrations.filter(
    (item) => item.status === "CONFIRMED",
  ).length;

  const cancelledCount = registrations.filter(
    (item) => item.status === "CANCELLED",
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <BackButton
            fallbackHref={`/events/${eventId}/edit`}
            className="mb-3"
          />
          <h1 className="text-2xl font-bold">Participants</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage event registrations and participant information.
          </p>
        </div>

        <button
          onClick={handleExport}
          disabled={exporting}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
        >
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Registrations" value={pagination.total} />

        <SummaryCard label="Confirmed on This Page" value={confirmedCount} />

        <SummaryCard label="Cancelled on This Page" value={cancelledCount} />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email or registration ID..."
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"
        />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="ALL">All statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          value={ticketCategoryId}
          onChange={(event) => setTicketCategoryId(event.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="ALL">All ticket categories</option>
          {tickets.map((ticket) => (
            <option key={ticket.id} value={ticket.id}>
              {ticket.name}
            </option>
          ))}
        </select>
      </div>

      {/* Participants table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-muted-foreground">
              <tr>
                <th className="px-5 py-4 font-medium">Participant</th>
                <th className="px-5 py-4 font-medium">Ticket</th>
                <th className="px-5 py-4 font-medium">Registration ID</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    Loading participants...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    No registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((participant) => (
                  <tr key={participant.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {participant.participantName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {participant.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {participant.ticketCategory?.name ?? "—"}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs">
                      {participant.registrationId}
                    </td>

                    <td className="px-5 py-4">
                      {new Date(participant.createdAt).toLocaleDateString(
                        "en-IN",
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={participant.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => viewDetails(participant.id)}
                          className="rounded-md border px-3 py-1.5 text-xs"
                        >
                          View
                        </button>

                        {participant.status === "CONFIRMED" && (
                          <button
                            onClick={() => handleCancel(participant.id)}
                            disabled={cancellingId === participant.id}
                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-600 disabled:opacity-50"
                          >
                            {cancellingId === participant.id
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
            {" · "}
            {pagination.total} registrations
          </p>

          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadRegistrations(pagination.page - 1)}
              className="rounded-md border px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadRegistrations(pagination.page + 1)}
              className="rounded-md border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Participant details */}
      {(detailsLoading || selectedParticipant) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Participant Details</h2>

              <button
                onClick={() => setSelectedParticipant(null)}
                className="rounded-md border px-3 py-1"
                aria-label="Close participant details"
              >
                ✕
              </button>
            </div>

            {detailsLoading ? (
              <p className="py-8 text-center">Loading participant details...</p>
            ) : selectedParticipant ? (
              <div className="space-y-5">
                <DetailRow
                  label="Name"
                  value={selectedParticipant.participantName}
                />
                <DetailRow label="Email" value={selectedParticipant.email} />
                <DetailRow
                  label="Phone"
                  value={selectedParticipant.phone ?? "Not provided"}
                />
                <DetailRow
                  label="Registration ID"
                  value={selectedParticipant.registrationId}
                />
                <DetailRow
                  label="Ticket"
                  value={selectedParticipant.ticketCategory?.name ?? "—"}
                />
                <DetailRow
                  label="Registered On"
                  value={new Date(selectedParticipant.createdAt).toLocaleString(
                    "en-IN",
                  )}
                />
                <DetailRow label="Status" value={selectedParticipant.status} />

                <div className="border-t pt-4">
                  <h3 className="mb-3 font-semibold">Custom Form Answers</h3>

                  {selectedParticipant.answers?.length ? (
                    selectedParticipant.answers.map((answer: any) => (
                      <DetailRow
                        key={answer.id}
                        label={answer.field.label}
                        value={
                          Array.isArray(answer.value)
                            ? answer.value.join(", ")
                            : String(answer.value ?? "—")
                        }
                      />
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No additional answers.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const confirmed = status === "CONFIRMED";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        confirmed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {status}
    </span>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}
