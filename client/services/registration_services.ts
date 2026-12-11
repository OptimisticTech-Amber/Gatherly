import api from "@/lib/axios";
import type { RegistrationFilters, ParticipantRegistration } from "@/types";

export async function getRegistrations(
  eventId: string,
  filters: RegistrationFilters = {},
) {
  const response = await api.get(`/events/${eventId}/registrations`, {
    params: {
      ...filters,
      status: filters.status === "ALL" ? undefined : filters.status,
    },
  });

  return response.data.data;
}

export async function getRegistrationDetails(
  eventId: string,
  registrationId: string,
) {
  const response = await api.get(
    `/events/${eventId}/registrations/${registrationId}`,
  );

  return response.data.data as ParticipantRegistration;
}

export async function cancelRegistration(
  eventId: string,
  registrationId: string,
) {
  const response = await api.patch(
    `/events/${eventId}/registrations/${registrationId}/cancel`,
  );

  return response.data.data;
}

export async function exportRegistrations(
  eventId: string,
  filters: RegistrationFilters = {},
) {
  const response = await api.get(`/events/${eventId}/registrations/export`, {
    params: {
      search: filters.search,
      status: filters.status === "ALL" ? undefined : filters.status,
      ticketCategoryId: filters.ticketCategoryId,
    },
    responseType: "blob",
  });

  const blob = new Blob([response.data], {
    type: "text/csv;charset=utf-8;",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "gatherly-participants.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}
