
import api from "@/lib/axios";
import type {
  PublicEvent,
  RegisterForEventInput,
} from "@/types";

export async function getPublicEvent(slug: string) {
  const response = await api.get(`/public/events/${slug}`);

  return response.data.data as PublicEvent;
}

export async function registerForEvent(
  slug: string,
  payload: RegisterForEventInput
) {
  const response = await api.post(
    `/public/events/${slug}/register`,
    payload
  );

  return response.data.data;
}
