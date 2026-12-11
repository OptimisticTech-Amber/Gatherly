import api from "@/lib/axios";
import type {
  TicketCategory,
  CreateTicketInput,
  UpdateTicketInput,
} from "../types";

export const getTickets = async (eventId: string) => {
  const response = await api.get(`/events/${eventId}/tickets`);

  return response.data.data as TicketCategory[];
};

export const createTicket = async (
  eventId: string,
  values: CreateTicketInput,
) => {
  const response = await api.post(`/events/${eventId}/tickets`, values);

  return response.data.data as TicketCategory;
};

export const updateTicket = async (
  eventId: string,
  ticketId: string,
  values: UpdateTicketInput,
) => {
  const response = await api.patch(
    `/events/${eventId}/tickets/${ticketId}`,
    values,
  );

  return response.data.data as TicketCategory;
};

export const deleteTicket = async (eventId: string, ticketId: string) => {
  const response = await api.delete(`/events/${eventId}/tickets/${ticketId}`);

  return response.data;
};
