
"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { uploadImage } from "@/services/upload_services";
import type { UploadPurpose } from "@/types";

interface ImageUploadProps {
  purpose: UploadPurpose;
  eventId?: string;
  value?: string;
  onUpload: (url: string) => void;
  label?: string;
}

export default function ImageUpload({
  purpose,
  eventId,
  value,
  onUpload,
  label = "Upload image",
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(value ?? null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);

    try {
      const result = await uploadImage(file, purpose, eventId);

      setPreview(result.url);
      onUpload(result.url);

      toast.success("Image uploaded successfully.");
    } catch (error) {
      setPreview(value ?? null);
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = () => {
    setPreview(null);
    onUpload("");
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">{label}</label>

      {preview ? (
        <div className="relative h-48 w-full overflow-hidden rounded-xl border">
          <Image
            src={preview}
            alt="Uploaded image preview"
            fill
            unoptimized
            className="object-cover"
          />

          <button
            type="button"
            onClick={removeImage}
            disabled={uploading}
            className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label className="flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 hover:bg-gray-50">
          {uploading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <ImagePlus size={28} />
          )}

          <span className="text-sm text-gray-500">
            {uploading ? "Uploading..." : "Click to upload an image"}
          </span>

          <span className="text-xs text-gray-400">
            JPG, PNG or WebP · Maximum 5 MB
          </span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      )}
    </div>
  );
}
