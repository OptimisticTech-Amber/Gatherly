
import api from "@/lib/axios";
import type { UploadPurpose, UploadResponse } from "@/types";

export async function uploadImage(
  file: File,
  purpose: UploadPurpose,
  eventId?: string
): Promise<UploadResponse> {
  const formData = new FormData();

  formData.append("image", file);
  formData.append("purpose", purpose);

  if (eventId) {
    formData.append("eventId", eventId);
  }

  const response = await api.post("/uploads/image", formData);

  return response.data.data as UploadResponse;
}
