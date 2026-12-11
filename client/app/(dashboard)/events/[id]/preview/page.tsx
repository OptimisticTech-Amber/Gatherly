"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  CalendarDays,
  MapPin,
  Monitor,
} from "lucide-react";
import { toast } from "sonner";

import { getEventById } from "@/services/event_services";
import BackButton from "@/components/ui/back_button";

interface PreviewSection {
  id: string;
  type: string;
  title?: string | null;
  content: Record<string, unknown>;
  position: number;
  isVisible: boolean;
}

interface PreviewEvent {
  id: string;
  name: string;
  slug: string;
  description: string;
  category?: string | null;
  banner?: string | null;
  logo?: string | null;
  startAt: string;
  endAt: string;
  mode: string;
  venue?: string | null;
  organizerName?: string | null;

  landingPage?: {
    template: string;
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
    sections: PreviewSection[];
  } | null;
}

export default function EventPreviewPage() {
  const params = useParams();
  const router = useRouter();

  const eventId = params.id as string;

  const [event, setEvent] = useState<PreviewEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPreview() {
      try {
        const result = await getEventById(eventId);

        setEvent(result as PreviewEvent);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load event preview",
        );

        router.replace("/events");
      } finally {
        setLoading(false);
      }
    }

    if (eventId) {
      loadPreview();
    }
  }, [eventId, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (!event) {
    return null;
  }

  const landingPage = event.landingPage;

  const sections = [...(landingPage?.sections ?? [])]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.position - b.position);

  const primaryColor = landingPage?.primaryColor ?? "#6D4AFF";
  const backgroundColor = landingPage?.backgroundColor ?? "#FFFFFF";
  const fontFamily = landingPage?.fontFamily ?? "Inter";

  const template = landingPage?.template ?? "modern";

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const getSectionContent = (content: Record<string, unknown>, key: string) => {
    const value = content[key];

    return typeof value === "string" ? value : "";
  };

  const renderSection = (section: PreviewSection) => {
    const content = section.content ?? {};

    const description = getSectionContent(content, "description");
    const details = getSectionContent(content, "details");
    const image = getSectionContent(content, "image");

    return (
      <section
        key={section.id}
        className={`my-8 rounded-2xl border border-gray-100 p-6 sm:p-10 ${
          template === "minimal"
            ? "rounded-none border-x-0 border-t-0 shadow-none"
            : template === "conference"
              ? "shadow-lg"
              : "shadow-sm"
        }`}
      >
        <div
          className="mb-5 h-1 w-12 rounded-full"
          style={{ backgroundColor: primaryColor }}
        />

        <h2 className="mb-5 text-2xl font-bold sm:text-3xl">
          {section.title || section.type}
        </h2>

        {image && (
          <img
            src={image}
            alt={section.title || section.type}
            className="mb-6 max-h-96 w-full rounded-xl object-cover"
          />
        )}

        {description && (
          <p className="whitespace-pre-line leading-8 text-gray-600">
            {description}
          </p>
        )}

        {details && (
          <div className="mt-5 whitespace-pre-line leading-7 text-gray-600">
            {details}
          </div>
        )}
      </section>
    );
  };

  return (
    <main
      className="min-h-screen "
      style={{
        backgroundColor,
        fontFamily,
      }}
    >
      {/* Preview Toolbar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-secondary px-5 py-3 backdrop-blur">
        <div>
          <p className="font-semibold">Event Preview</p>

          <p className="text-xs text-gray-500">
            Only you can see this preview.
          </p>
        </div>

        <BackButton
          fallbackHref={`/events/${eventId}/landing-page`}
          label="Back to Editor"
          className="rounded-lg border px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-black"
        />
      </div>

      <div className="mx-auto max-w-6xl px-5 py-8">
        {/* Event Banner */}
        {event.banner && (
          <div className="mb-8 h-64 overflow-hidden rounded-2xl sm:h-[420px]">
            <img
              src={event.banner}
              alt={event.name}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Event Information */}
        <section className="py-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {event.logo && (
              <img
                src={event.logo}
                alt={`${event.name} logo`}
                className="h-20 w-20 rounded-xl border object-cover"
              />
            )}

            <div>
              {event.category && (
                <p
                  className="mb-2 text-sm font-semibold"
                  style={{ color: primaryColor }}
                >
                  {event.category}
                </p>
              )}

              <h1 className="text-3xl font-bold sm:text-5xl">{event.name}</h1>
            </div>
          </div>

          {event.description && (
            <p className="mt-6 max-w-3xl whitespace-pre-line text-base leading-8 text-gray-600">
              {event.description}
            </p>
          )}

          {/* Event Details */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border bg-white p-4">
              <CalendarDays size={20} style={{ color: primaryColor }} />

              <div>
                <p className="text-sm font-semibold">Start Date</p>
                <p className="mt-1 text-sm text-gray-500">
                  {formatDate(event.startAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border bg-white p-4">
              <CalendarDays size={20} style={{ color: primaryColor }} />

              <div>
                <p className="text-sm font-semibold">End Date</p>
                <p className="mt-1 text-sm text-gray-500">
                  {formatDate(event.endAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border bg-white p-4">
              {event.mode === "ONLINE" ? (
                <Monitor size={20} style={{ color: primaryColor }} />
              ) : (
                <MapPin size={20} style={{ color: primaryColor }} />
              )}

              <div>
                <p className="text-sm font-semibold">
                  {event.mode === "ONLINE" ? "Event Mode" : "Venue"}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {event.mode === "ONLINE"
                    ? "Online Event"
                    : event.venue || "Venue not specified"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Landing Page Sections */}
        <div>
          {sections.length > 0 ? (
            sections.map(renderSection)
          ) : (
            <div className="my-10 rounded-xl border border-dashed p-10 text-center">
              <h2 className="font-semibold text-gray-700">
                No sections added yet
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Add sections from the Landing Page Builder to customize your
                event page.
              </p>

              <Link
                href={`/events/${eventId}/landing-page`}
                className="mt-5 inline-flex rounded-lg px-5 py-2 text-sm font-medium text-white"
                style={{ backgroundColor: primaryColor }}
              >
                Edit Landing Page
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t py-10 text-center text-sm text-gray-500">
          <p>Organized by {event.organizerName || "Event Organizer"}</p>

          <p className="mt-2">Powered by Gatherly</p>
        </footer>
      </div>
    </main>
  );
}
