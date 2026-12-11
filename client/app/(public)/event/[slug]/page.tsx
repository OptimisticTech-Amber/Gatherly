"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  getPublicEvent,
  registerForEvent,
} from "@/services/public_event_services";

import { createRegistrationSchema } from "@/schemas/public_event_schema";

import type {
  PublicEvent,
  PublicEventSection,
  PublicRegistrationField,
} from "@/types";

type RegistrationValues = {
  participantName: string;
  email: string;
  phone?: string;
  ticketCategoryId: string;
  answers: Record<string, unknown>;
};

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export default function PublicEventPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [registration, setRegistration] = useState<{
    registrationId: string;
  } | null>(null);

  const registrationSchema = useMemo(
    () => createRegistrationSchema(event?.fields ?? []),
    [event?.fields],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      participantName: "",
      email: "",
      phone: "",
      ticketCategoryId: "",
      answers: {},
    },
  });

  useEffect(() => {
    async function loadEvent() {
      try {
        const data = await getPublicEvent(slug);
        setEvent(data);
      } catch {
        toast.error("Event not found or unavailable");
      } finally {
        setLoading(false);
      }
    }

    if (slug) loadEvent();
  }, [slug]);

  const onSubmit = async (values: RegistrationValues) => {
    if (!event) return;

    try {
      setSubmitting(true);

      const result = await registerForEvent(event.slug, {
        ticketCategoryId: values.ticketCategoryId,
        participantName: values.participantName,
        email: values.email,
        phone: values.phone,
        answers: values.answers,
      });

      setRegistration({
        registrationId:
          result.registrationId ?? result.registration?.registrationId,
      });

      toast.success("Registration completed successfully");
      reset();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Event not found</h1>
          <p className="mt-2 text-muted-foreground">
            This event may be unpublished or no longer available.
          </p>
        </div>
      </div>
    );
  }

  const primaryColor = event.landingPage?.primaryColor ?? "#6D4AFF";

  const backgroundColor = event.landingPage?.backgroundColor ?? "#FFFFFF";

  const fontFamily = event.landingPage?.fontFamily ?? "Inter";

  const sections = [...(event.landingPage?.sections ?? [])]
    .filter((section) => section.isVisible)
    .sort((a, b) => a.position - b.position);

  if (registration) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-4"
        style={{ backgroundColor }}
      >
        <div className="w-full max-w-lg rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            ✓
          </div>

          <h1 className="text-2xl font-bold">Registration Successful!</h1>

          <p className="mt-3 text-muted-foreground">
            You have successfully registered for {event.name}.
          </p>

          <div className="mt-6 rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-muted-foreground">
              Your Registration ID
            </p>
            <p className="mt-1 break-all font-semibold">
              {registration.registrationId}
            </p>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            A confirmation email will be sent to your registered email address.
          </p>
        </div>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor,
        fontFamily,
      }}
    >
      {/* Hero */}
      <section
        className="px-5 py-20 text-center text-white"
        style={{ backgroundColor: primaryColor }}
      >
        {event.banner ? (
          <div className="relative h-64 w-full overflow-hidden rounded-2xl sm:h-80 lg:h-[420px]">
            <img
              src={event.banner}
              alt={`${event.name} banner`}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-2xl bg-gray-100 sm:h-80">
            <span className="text-gray-400">No event banner available</span>
          </div>
        )}
        <div className="mt-6 flex items-center gap-4">
          {event.logo && (
            <img
              src={event.logo}
              alt={`${event.name} logo`}
              className="h-16 w-16 rounded-xl border object-cover"
            />
          )}

          <div>
            <h1 className="text-3xl font-bold">{event.name}</h1>

            <p className="mt-1 text-gray-500">{event.category}</p>
            <p className="mx-auto mt-5 max-w-2xl text-lg opacity-90">
              {event.description}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <span>{formatDate(event.startAt)}</span>
          <span>·</span>
          <span>{event.mode}</span>
          {event.venue && (
            <>
              <span>·</span>
              <span>{event.venue}</span>
            </>
          )}
        </div>

        <a
          href="#register"
          className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold"
          style={{ color: primaryColor }}
        >
          Register Now
        </a>
      </section>

      {/* Custom landing page sections */}
      {sections.map((section) => (
        <EventSection
          key={section.id}
          section={section}
          primaryColor={primaryColor}
        />
      ))}

      {/* Event information */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <h2 className="mb-6 text-2xl font-bold">Event Information</h2>

        <div className="grid gap-5 rounded-xl border bg-white p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Starts</p>
            <p className="mt-1 font-medium">{formatDate(event.startAt)}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Ends</p>
            <p className="mt-1 font-medium">{formatDate(event.endAt)}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Mode</p>
            <p className="mt-1 font-medium">{event.mode}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Venue</p>
            <p className="mt-1 font-medium">
              {event.venue ?? "To be announced"}
            </p>
          </div>

          {event.organizerName && (
            <div>
              <p className="text-sm text-muted-foreground">Organizer</p>
              <p className="mt-1 font-medium">{event.organizerName}</p>
            </div>
          )}
        </div>
      </section>

      {/* Registration */}
      <section
        id="register"
        className="mx-auto max-w-3xl scroll-mt-8 px-5 py-12"
      >
        <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-bold">Register for this event</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Complete the form below to reserve your free ticket.
          </p>

          {!event.registrationAvailable ? (
            <div className="mt-6 rounded-lg bg-amber-50 p-5 text-amber-800">
              {event.registrationNotStarted
                ? "Registration has not started yet."
                : event.registrationEnded
                  ? "Registration has ended."
                  : event.eventAtCapacity
                    ? "This event has reached its registration capacity."
                    : "Registration is currently closed."}
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Participant details */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full Name *
                </label>
                <input
                  {...register("participantName")}
                  className="w-full rounded-lg border p-3"
                  placeholder="Enter your full name"
                />
                <ErrorMessage message={errors.participantName?.message} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="w-full rounded-lg border p-3"
                  placeholder="you@example.com"
                />
                <ErrorMessage message={errors.email?.message} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Phone Number
                </label>
                <input
                  {...register("phone")}
                  className="w-full rounded-lg border p-3"
                  placeholder="Enter phone number"
                />
              </div>

              {/* Ticket selection */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Select Ticket *
                </label>

                <select
                  {...register("ticketCategoryId")}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose a ticket</option>

                  {event.tickets
                    .filter(
                      (ticket: any) =>
                        ticket.isActive && ticket.availableQuantity > 0,
                    )
                    .map((ticket: any) => (
                      <option key={ticket.id} value={ticket.id}>
                        {ticket.name} — {ticket.availableQuantity} available
                      </option>
                    ))}
                </select>

                <ErrorMessage message={errors.ticketCategoryId?.message} />
              </div>

              {/* Dynamic custom fields */}
              {event.fields
                .slice()
                .sort((a: any, b: any) => a.position - b.position)
                .map((field: any) => (
                  <DynamicField
                    key={field.id}
                    field={field}
                    register={register}
                    error={
                      errors.answers?.[field.name]?.message as
                        | string
                        | undefined
                    }
                  />
                ))}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg px-5 py-3 font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: primaryColor }}
              >
                {submitting ? "Submitting..." : "Complete Registration"}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="border-t px-5 py-8 text-center text-sm text-muted-foreground">
        Powered by Gatherly
      </footer>
    </main>
  );
}

function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="mt-1 text-sm text-red-500">{message}</p>;
}

function EventSection({
  section,
  primaryColor,
}: {
  section: PublicEventSection;
  primaryColor: string;
}) {
  const description = String(section.content.description ?? "");
  const details = String(section.content.details ?? "");

  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <h2 className="mb-5 text-3xl font-bold" style={{ color: primaryColor }}>
        {section.title}
      </h2>

      {description && (
        <p className="whitespace-pre-line leading-8 text-gray-700">
          {description}
        </p>
      )}

      {details && (
        <p className="mt-4 whitespace-pre-line leading-8 text-gray-600">
          {details}
        </p>
      )}
    </section>
  );
}

function DynamicField({
  field,
  register,
  error,
}: {
  field: PublicRegistrationField;
  register: ReturnType<typeof useForm<RegistrationValues>>["register"];
  error?: string;
}) {
  const name = `answers.${field.name}` as const;

  return (
    <div>
      <label className="mb-2 block text-sm font-medium">
        {field.label}
        {field.required ? " *" : ""}
      </label>

      {field.type === "TEXTAREA" ? (
        <textarea
          {...register(name)}
          rows={4}
          className="w-full rounded-lg border p-3"
        />
      ) : field.type === "DROPDOWN" ? (
        <select {...register(name)} className="w-full rounded-lg border p-3">
          <option value="">Select an option</option>
          {(field.options ?? []).map((option: any) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : field.type === "RADIO" ? (
        <div className="space-y-2">
          {(field.options ?? []).map((option: any) => (
            <label key={option} className="flex items-center gap-2">
              <input type="radio" value={option} {...register(name)} />
              {option}
            </label>
          ))}
        </div>
      ) : field.type === "CHECKBOX" ? (
        <div className="space-y-2">
          {(field.options ?? []).map((option: any) => (
            <label key={option} className="flex items-center gap-2">
              <input type="checkbox" value={option} {...register(name)} />
              {option}
            </label>
          ))}
        </div>
      ) : (
        <input
          type={
            field.type === "EMAIL"
              ? "email"
              : field.type === "NUMBER"
                ? "number"
                : field.type === "DATE"
                  ? "date"
                  : field.type === "PHONE"
                    ? "tel"
                    : "text"
          }
          {...register(name)}
          className="w-full rounded-lg border p-3"
        />
      )}

      <ErrorMessage message={error} />
    </div>
  );
}
