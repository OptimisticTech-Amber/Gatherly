"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Plus, Ticket, Pencil, Trash2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import BackButton from "@/components/ui/back_button";

import { ticketSchema, type TicketFormValues } from "@/schemas/ticket_schema";

import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "@/services/ticket_services";

import type { TicketCategory } from "@/types";

export default function TicketManagementPage() {
  const params = useParams();
  const eventId = params.id as string;

  const [tickets, setTickets] = useState<TicketCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketCategory | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      name: "",
      description: "",
      quantity: 1,
    },
  });

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getTickets(eventId);
      setTickets(result);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load tickets");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const openCreateModal = () => {
    setEditingTicket(null);

    reset({
      name: "",
      description: "",
      quantity: 1,
    });

    setModalOpen(true);
  };

  const openEditModal = (ticket: TicketCategory) => {
    setEditingTicket(ticket);

    reset({
      name: ticket.name,
      description: ticket.description || "",
      quantity: ticket.quantity,
    });

    setModalOpen(true);
  };

  const onSubmit = async (values: TicketFormValues) => {
    try {
      if (editingTicket) {
        await updateTicket(eventId, editingTicket.id, values);
        toast.success("Ticket updated successfully");
      } else {
        await createTicket(eventId, values);
        toast.success("Ticket created successfully");
      }

      setModalOpen(false);
      await fetchTickets();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to save ticket");
    }
  };

  const handleToggleStatus = async (ticket: TicketCategory) => {
    try {
      await updateTicket(eventId, ticket.id, {
        isActive: !ticket.isActive,
      });

      toast.success(
        ticket.isActive ? "Ticket deactivated" : "Ticket activated",
      );

      await fetchTickets();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to update ticket");
    }
  };

  const handleDelete = async (ticket: TicketCategory) => {
    if (!window.confirm(`Deactivate "${ticket.name}"?`)) return;

    try {
      await deleteTicket(eventId, ticket.id);
      toast.success("Ticket deactivated successfully");
      await fetchTickets();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to deactivate ticket",
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-[#C0FF02]";

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  const totalCapacity = tickets
    .filter((ticket) => ticket.isActive)
    .reduce((total, ticket) => total + ticket.quantity, 0);

  const totalSold = tickets.reduce(
    (total, ticket) => total + ticket.soldCount,
    0,
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <BackButton
            fallbackHref={`/events/${eventId}/edit`}
            className="mb-4"
          />
          <h1 className="text-3xl font-bold">Tickets</h1>
          <p className="mt-2 text-gray-500">
            Create and manage your free ticket categories.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#C0FF02] px-5 py-3 font-semibold text-black hover:bg-[#a9e600]"
        >
          <Plus size={18} />
          Add ticket
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Ticket categories" value={tickets.length} />
        <SummaryCard label="Total capacity" value={totalCapacity} />
        <SummaryCard label="Tickets sold" value={totalSold} />
      </div>

      {/* Ticket list */}
      {tickets.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-12 text-center">
          <Ticket size={40} className="mx-auto text-gray-400" />

          <h2 className="mt-4 text-xl font-semibold">No tickets created yet</h2>

          <p className="mt-2 text-gray-500">
            Create your first ticket category to allow registrations.
          </p>

          <button
            onClick={openCreateModal}
            className="mt-5 rounded-lg bg-[#C0FF02] px-5 py-3 font-semibold text-black"
          >
            Create ticket
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">Ticket</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Sold</th>
                  <th className="px-5 py-4">Available</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{ticket.name}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {ticket.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4">{ticket.quantity}</td>

                    <td className="px-5 py-4">{ticket.soldCount}</td>

                    <td className="px-5 py-4">
                      {Math.max(0, ticket.quantity - ticket.soldCount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          ticket.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {ticket.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openEditModal(ticket)}
                          aria-label="Edit ticket"
                          className="text-gray-500 hover:text-black"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(ticket)}
                          className="text-sm text-gray-500 hover:text-black"
                        >
                          {ticket.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          onClick={() => handleDelete(ticket)}
                          aria-label="Deactivate ticket"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingTicket ? "Edit ticket" : "Create ticket"}
              </h2>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Ticket name *
                </label>

                <input
                  {...register("name")}
                  placeholder="e.g. General Admission"
                  className={inputClass}
                />

                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  {...register("description")}
                  rows={3}
                  placeholder="Describe this ticket category..."
                  className={inputClass}
                />

                {errors.description && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Quantity *
                </label>

                <input
                  type="number"
                  min="1"
                  {...register("quantity", {
                    valueAsNumber: true,
                  })}
                  className={inputClass}
                />

                {errors.quantity && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border px-5 py-3 text-sm font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-[#C0FF02] px-5 py-3 text-sm font-semibold text-black disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingTicket
                      ? "Save changes"
                      : "Create ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
