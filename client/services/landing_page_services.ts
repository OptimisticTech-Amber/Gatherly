
import api from "@/lib/axios";
import type {
  LandingPage,
  UpdateLandingPageInput,
  CreateSectionInput,
  UpdateSectionInput,
} from "@/types";

export async function getLandingPage(eventId: string) {
  const response = await api.get(
    `/events/${eventId}/landing-page`
  );

  return response.data.data as LandingPage;
}

export async function updateLandingPage(
  eventId: string,
  payload: UpdateLandingPageInput
) {
  const response = await api.put(
    `/events/${eventId}/landing-page`,
    payload
  );

  return response.data.data as LandingPage;
}

export async function createSection(
  eventId: string,
  payload: CreateSectionInput
) {
  const response = await api.post(
    `/events/${eventId}/landing-page/sections`,
    payload
  );

  return response.data.data;
}

export async function updateSection(
  eventId: string,
  sectionId: string,
  payload: UpdateSectionInput
) {
  const response = await api.patch(
    `/events/${eventId}/landing-page/sections/${sectionId}`,
    payload
  );

  return response.data.data;
}

export async function deleteSection(
  eventId: string,
  sectionId: string
) {
  const response = await api.delete(
    `/events/${eventId}/landing-page/sections/${sectionId}`
  );

  return response.data;
}

export async function reorderSections(
  eventId: string,
  sectionIds: string[]
) {
  const response = await api.patch(
    `/events/${eventId}/landing-page/sections/reorder`,
    { sectionIds }
  );

  return response.data.data;
}
