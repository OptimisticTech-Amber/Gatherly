"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  createEvent,
} from "@/services/event_services";
import { eventSchema, type EventFormValues } from "@/schemas/event_schema";
import BackButton from "@/components/ui/back_button";
export default function CreateEventPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      startAt: "",
      endAt: "",
      mode: "OFFLINE",
      venue: "",
      organizerName: "",
      contactEmail: "",
      contactPhone: "",
      registrationStart: "",
      registrationEnd: "",
    },
  });

  const eventMode = watch("mode");

  const onSubmit = async (values: EventFormValues) => {
    try {
      const result = await createEvent(values);

      toast.success("Event created successfully!");

      router.push(`/events/${result.id}/edit`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create event");
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-[#C0FF02]";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div>
        <BackButton
          fallbackHref="/events"
          label="Back to events"
          className="mb-5 hover:text-black"
        />

        <h1 className="text-3xl font-bold">Create an event</h1>

        <p className="mt-2 text-gray-500">
          Add your event details to get started with Gatherly.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic information */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Basic information</h2>
            <p className="text-sm text-gray-500">
              Tell people what your event is about.
            </p>
          </div>

          <div>
            <label className={labelClass}>Event name *</label>
            <input
              {...register("name")}
              placeholder="e.g. Full Stack Developer Meetup"
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Describe your event..."
              className={inputClass}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <select {...register("category")} className={inputClass}>
              <option value="">Select category</option>
              <option value="Technology">Technology</option>
              <option value="Business">Business</option>
              <option value="Education">Education</option>
              <option value="Workshop">Workshop</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-500">
                {errors.category.message}
              </p>
            )}
          </div>
        </section>

        {/* Date and location */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Date and location</h2>
            <p className="text-sm text-gray-500">
              When and where will your event take place?
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Start date and time *</label>
              <input
                type="datetime-local"
                {...register("startAt")}
                className={inputClass}
              />
              {errors.startAt && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.startAt.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>End date and time *</label>
              <input
                type="datetime-local"
                {...register("endAt")}
                className={inputClass}
              />
              {errors.endAt && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.endAt.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Event mode *</label>
            <select {...register("mode")} className={inputClass}>
              <option value="OFFLINE">Offline</option>
              <option value="ONLINE">Online</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          {eventMode !== "ONLINE" && (
            <div>
              <label className={labelClass}>Venue</label>
              <input
                {...register("venue")}
                placeholder="Enter event venue"
                className={inputClass}
              />
            </div>
          )}
        </section>

        {/* Organizer */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Organizer details</h2>
            <p className="text-sm text-gray-500">
              Contact information for participants.
            </p>
          </div>

          <div>
            <label className={labelClass}>Organizer name *</label>
            <input
              {...register("organizerName")}
              placeholder="Organization or organizer name"
              className={inputClass}
            />
            {errors.organizerName && (
              <p className="mt-1 text-sm text-red-500">
                {errors.organizerName.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Contact email *</label>
              <input
                {...register("contactEmail")}
                type="email"
                placeholder="contact@example.com"
                className={inputClass}
              />
              {errors.contactEmail && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.contactEmail.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Contact phone</label>
              <input
                {...register("contactPhone")}
                placeholder="Phone number"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Registration settings */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Registration settings</h2>
            <p className="text-sm text-gray-500">
              Configure when participants can register.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Registration starts</label>
              <input
                type="datetime-local"
                {...register("registrationStart")}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Registration ends</label>
              <input
                type="datetime-local"
                {...register("registrationEnd")}
                className={inputClass}
              />
              {errors.registrationEnd && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.registrationEnd.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Maximum registrations</label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 200"
              className={inputClass}
              {...register("maxRegistrations", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
            />
            {errors.maxRegistrations && (
              <p className="mt-1 text-sm text-red-500">
                {errors.maxRegistrations.message}
              </p>
            )}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            href="/events"
            className="rounded-lg border px-6 py-3 text-center text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#C0FF02] px-6 py-3 text-sm font-semibold text-black hover:bg-[#a9e600] disabled:opacity-60"
          >
            <CalendarDays size={18} />
            {isSubmitting ? "Creating event..." : "Create event"}
          </button>
        </div>
      </form>
    </div>
  );
}
