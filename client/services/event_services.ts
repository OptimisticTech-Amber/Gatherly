import api from "@/lib/axios";
import { eventSchema, type EventFormValues } from "@/schemas/event_schema";
export interface Event {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string | null;
  startAt: string;
  endAt: string;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  venue: string | null;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  registrationsCount: number;
  maxRegistrations: number | null;
  createdAt: string;
}

export interface EventFilters {
  search?: string;
  status?: "DRAFT" | "PUBLISHED" | "CANCELLED";
  page?: number;
  limit?: number;
}

export const createEvent = async (values: EventFormValues) => {
  const payload = {
    ...values,
    startAt: new Date(values.startAt).toISOString(),
    endAt: new Date(values.endAt).toISOString(),
    registrationStart: values.registrationStart
      ? new Date(values.registrationStart).toISOString()
      : undefined,
    registrationEnd: values.registrationEnd
      ? new Date(values.registrationEnd).toISOString()
      : undefined,
  };

  const response = await api.post("/events", payload);
  return response.data.data;
};

export const getEvents = async (filters: EventFilters = {}) => {
  const response = await api.get("/events", {
    params: filters,
  });

  return response.data.data;
};

export const deleteEvent = async (eventId: string) => {
  const response = await api.delete(`/events/${eventId}`);
  return response.data;
};

export const getEventById = async (eventId: string) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data.data.event;
};

export const publishEvent = async (eventId: string) => {
  const response = await api.patch(`/events/${eventId}/publish`);
  return response.data.data;
};

export type UpdateEventInput = Partial<EventFormValues> & {
  banner?: string | null;
  logo?: string | null;
};

export async function updateEvent(eventId: string, values: UpdateEventInput) {
  const response = await api.patch(`/events/${eventId}`, values);
  return response.data.data;
}
