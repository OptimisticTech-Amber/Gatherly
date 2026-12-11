// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { ArrowLeft, Save, Globe, Loader2 } from "lucide-react";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { toast } from "sonner";

// import {
//   getEventById,
//   updateEvent,
//   publishEvent,
// } from "@/services/event_services";

// import { eventSchema, type EventFormValues } from "@/schemas/event_schema";

// type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

// function toLocalDateTime(value?: string | null) {
//   if (!value) return "";

//   const date = new Date(value);
//   const timezoneOffset = date.getTimezoneOffset() * 60000;

//   return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
// }

// export default function EditEventPage() {
//   const params = useParams();
//   const router = useRouter();

//   const eventId = params.id as string;

//   const [loading, setLoading] = useState(true);
//   const [status, setStatus] = useState<EventStatus>("DRAFT");
//   const [publishing, setPublishing] = useState(false);

//   const {
//     register,
//     handleSubmit,
//     reset,
//     watch,
//     formState: { errors, isSubmitting },
//   } = useForm<EventFormValues>({
//     resolver: zodResolver(eventSchema),
//     defaultValues: {
//       name: "",
//       description: "",
//       category: "",
//       startAt: "",
//       endAt: "",
//       mode: "OFFLINE",
//       venue: "",
//       organizerName: "",
//       contactEmail: "",
//       contactPhone: "",
//       registrationStart: "",
//       registrationEnd: "",
//     },
//   });

//   const eventMode = watch("mode");

//   useEffect(() => {
//     const loadEvent = async () => {
//       try {
//         const event = await getEventById(eventId);

//         setStatus(event.status);

//         reset({
//           name: event.name,
//           description: event.description,
//           category: event.category || "",
//           startAt: toLocalDateTime(event.startAt),
//           endAt: toLocalDateTime(event.endAt),
//           mode: event.mode,
//           venue: event.venue || "",
//           organizerName: event.organizerName || "",
//           contactEmail: event.contactEmail || "",
//           contactPhone: event.contactPhone || "",
//           registrationStart: toLocalDateTime(event.registrationStart),
//           registrationEnd: toLocalDateTime(event.registrationEnd),
//           maxRegistrations: event.maxRegistrations ?? undefined,
//         });
//       } catch (error) {
//         toast.error(
//           error instanceof Error ? error.message : "Unable to load event",
//         );
//         router.replace("/events");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (eventId) loadEvent();
//   }, [eventId, reset, router]);

//   const onSubmit = async (values: EventFormValues) => {
//     try {
//       await updateEvent(eventId, values);
//       toast.success("Event details updated successfully");
//     } catch (error) {
//       toast.error(
//         error instanceof Error ? error.message : "Failed to update event",
//       );
//     }
//   };

//   const handlePublish = async () => {
//     setPublishing(true);

//     await handleSubmit(
//       async (values) => {
//         try {
//           await updateEvent(eventId, values);
//           await publishEvent(eventId);

//           setStatus("PUBLISHED");
//           toast.success("Your event is now published!");
//         } catch (error) {
//           toast.error(
//             error instanceof Error ? error.message : "Unable to publish event",
//           );
//         } finally {
//           setPublishing(false);
//         }
//       },
//       () => {
//         toast.error("Please fix the validation errors first.");
//         setPublishing(false);
//       },
//     )();
//   };

//   const inputClass =
//     "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-[#C0FF02]";

//   const labelClass = "mb-2 block text-sm font-medium text-gray-700";

//   if (loading) {
//     return (
//       <div className="flex min-h-[50vh] items-center justify-center">
//         <Loader2 className="animate-spin" />
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-4xl space-y-8">
//       {/* Header */}
//       <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//         <div>
//           <Link
//             href="/events"
//             className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
//           >
//             <ArrowLeft size={16} />
//             Back to events
//           </Link>

//           <h1 className="text-3xl font-bold">Edit Event</h1>

//           <p className="mt-2 text-gray-500">
//             Update your event information and manage its status.
//           </p>
//         </div>

//         <span className="w-fit rounded-full bg-gray-100 px-4 py-2 text-sm font-medium">
//           {status}
//         </span>
//       </div>

//       <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
//         {/* Basic information */}
//         <section className="space-y-5 rounded-xl border bg-white p-6">
//           <div>
//             <h2 className="text-lg font-semibold">Basic information</h2>
//             <p className="text-sm text-gray-500">
//               Update your event title and description.
//             </p>
//           </div>

//           <div>
//             <label className={labelClass}>Event name *</label>
//             <input {...register("name")} className={inputClass} />
//             {errors.name && (
//               <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
//             )}
//           </div>

//           <div>
//             <label className={labelClass}>Description *</label>
//             <textarea
//               {...register("description")}
//               rows={4}
//               className={inputClass}
//             />
//             {errors.description && (
//               <p className="mt-1 text-sm text-red-500">
//                 {errors.description.message}
//               </p>
//             )}
//           </div>

//           <div>
//             <label className={labelClass}>Category *</label>
//             <select {...register("category")} className={inputClass}>
//               <option value="">Select category</option>
//               <option value="Technology">Technology</option>
//               <option value="Business">Business</option>
//               <option value="Education">Education</option>
//               <option value="Workshop">Workshop</option>
//               <option value="Entertainment">Entertainment</option>
//               <option value="Other">Other</option>
//             </select>
//             {errors.category && (
//               <p className="mt-1 text-sm text-red-500">
//                 {errors.category.message}
//               </p>
//             )}
//           </div>

//         </section>

//         {/* Date and location */}
//         <section className="space-y-5 rounded-xl border bg-white p-6">
//           <h2 className="text-lg font-semibold">Date and location</h2>

//           <div className="grid gap-5 sm:grid-cols-2">
//             <div>
//               <label className={labelClass}>Start date *</label>
//               <input
//                 type="datetime-local"
//                 {...register("startAt")}
//                 className={inputClass}
//               />
//               {errors.startAt && (
//                 <p className="mt-1 text-sm text-red-500">
//                   {errors.startAt.message}
//                 </p>
//               )}
//             </div>

//             <div>
//               <label className={labelClass}>End date *</label>
//               <input
//                 type="datetime-local"
//                 {...register("endAt")}
//                 className={inputClass}
//               />
//               {errors.endAt && (
//                 <p className="mt-1 text-sm text-red-500">
//                   {errors.endAt.message}
//                 </p>
//               )}
//             </div>
//           </div>

//           <div>
//             <label className={labelClass}>Event mode *</label>
//             <select {...register("mode")} className={inputClass}>
//               <option value="OFFLINE">Offline</option>
//               <option value="ONLINE">Online</option>
//               <option value="HYBRID">Hybrid</option>
//             </select>
//           </div>

//           {eventMode !== "ONLINE" && (
//             <div>
//               <label className={labelClass}>Venue</label>
//               <input {...register("venue")} className={inputClass} />
//             </div>
//           )}
//         </section>

//         {/* Organizer */}
//         <section className="space-y-5 rounded-xl border bg-white p-6">
//           <h2 className="text-lg font-semibold">Organizer details</h2>

//           <div>
//             <label className={labelClass}>Organizer name *</label>
//             <input {...register("organizerName")} className={inputClass} />
//             {errors.organizerName && (
//               <p className="mt-1 text-sm text-red-500">
//                 {errors.organizerName.message}
//               </p>
//             )}
//           </div>

//           <div className="grid gap-5 sm:grid-cols-2">
//             <div>
//               <label className={labelClass}>Contact email *</label>
//               <input
//                 type="email"
//                 {...register("contactEmail")}
//                 className={inputClass}
//               />
//               {errors.contactEmail && (
//                 <p className="mt-1 text-sm text-red-500">
//                   {errors.contactEmail.message}
//                 </p>
//               )}
//             </div>

//             <div>
//               <label className={labelClass}>Contact phone</label>
//               <input {...register("contactPhone")} className={inputClass} />
//             </div>
//           </div>
//         </section>

//         {/* Registration settings */}
//         <section className="space-y-5 rounded-xl border bg-white p-6">
//           <h2 className="text-lg font-semibold">Registration settings</h2>

//           <div className="grid gap-5 sm:grid-cols-2">
//             <div>
//               <label className={labelClass}>Registration starts</label>
//               <input
//                 type="datetime-local"
//                 {...register("registrationStart")}
//                 className={inputClass}
//               />
//             </div>

//             <div>
//               <label className={labelClass}>Registration ends</label>
//               <input
//                 type="datetime-local"
//                 {...register("registrationEnd")}
//                 className={inputClass}
//               />
//               {errors.registrationEnd && (
//                 <p className="mt-1 text-sm text-red-500">
//                   {errors.registrationEnd.message}
//                 </p>
//               )}
//             </div>
//           </div>

//           <div>
//             <label className={labelClass}>Maximum registrations</label>
//             <input
//               type="number"
//               min="1"
//               {...register("maxRegistrations", {
//                 setValueAs: (value) =>
//                   value === "" ? undefined : Number(value),
//               })}
//               className={inputClass}
//             />
//             {errors.maxRegistrations && (
//               <p className="mt-1 text-sm text-red-500">
//                 {errors.maxRegistrations.message}
//               </p>
//             )}
//           </div>
//         </section>

//         {/* Save */}
//         <div className="flex justify-end">
//           <button
//             type="submit"
//             disabled={isSubmitting}
//             className="inline-flex items-center gap-2 rounded-lg bg-[#C0FF02] px-6 py-3 font-semibold text-black hover:bg-[#a9e600] disabled:opacity-60"
//           >
//             <Save size={18} />
//             {isSubmitting ? "Saving..." : "Save changes"}
//           </button>
//         </div>
//       </form>

//       {/* Publish section */}
//       <section className="flex flex-col justify-between gap-4 rounded-xl border bg-white p-6 sm:flex-row sm:items-center">
//         <div>
//           <h2 className="font-semibold">Publish your event</h2>
//           <p className="mt-1 text-sm text-gray-500">
//             Make your event page available to the public. You must configure at
//             least one ticket category first.
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={handlePublish}
//           disabled={
//             publishing || status === "PUBLISHED" || status === "CANCELLED"
//           }
//           className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
//         >
//           {publishing ? (
//             <Loader2 size={18} className="animate-spin" />
//           ) : (
//             <Globe size={18} />
//           )}
//           {status === "PUBLISHED" ? "Already published" : "Publish event"}
//         </button>
//       </section>
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Save, Globe, Loader2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  getEventById,
  updateEvent,
  publishEvent,
} from "@/services/event_services";

import { eventSchema, type EventFormValues } from "@/schemas/event_schema";

import ImageUpload from "@/components/image_upload";
import BackButton from "@/components/ui/back_button";

type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

type EditableEvent = EventFormValues & {
  id: string;
  status: EventStatus;
  banner?: string | null;
  logo?: string | null;
};

function toLocalDateTime(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();

  const eventId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<EventStatus>("DRAFT");
  const [publishing, setPublishing] = useState(false);
  const [event, setEvent] = useState<EditableEvent | null>(null);
  const [publishedUrl, setPublishedUrl] = useState("");
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    getValues,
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

  // Load event details
  useEffect(() => {
    const loadEvent = async () => {
      try {
        const eventData = await getEventById(eventId);

        setEvent(eventData as EditableEvent);
        setStatus(eventData.status);

        reset({
          name: eventData.name,
          description: eventData.description,
          category: eventData.category || "",
          startAt: toLocalDateTime(eventData.startAt),
          endAt: toLocalDateTime(eventData.endAt),
          mode: eventData.mode,
          venue: eventData.venue || "",
          organizerName: eventData.organizerName || "",
          contactEmail: eventData.contactEmail || "",
          contactPhone: eventData.contactPhone || "",
          registrationStart: toLocalDateTime(eventData.registrationStart),
          registrationEnd: toLocalDateTime(eventData.registrationEnd),
          maxRegistrations: eventData.maxRegistrations ?? undefined,
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to load event",
        );

        router.replace("/events");
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      loadEvent();
    }
  }, [eventId, reset, router]);

  // Save event details
  const onSubmit = async (values: EventFormValues) => {
    try {
      await updateEvent(eventId, values);

      toast.success("Event details updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update event",
      );
    }
  };

  // Upload and save event images
  const handleImageUpload = async (field: "banner" | "logo", url: string) => {
    try {
      await updateEvent(eventId, {
        ...getValues(),
        [field]: url || null,
      });

      setEvent((previous) =>
        previous
          ? {
              ...previous,
              [field]: url || null,
            }
          : previous,
      );

      toast.success(
        field === "banner"
          ? "Event banner updated successfully"
          : "Event logo updated successfully",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save image",
      );

      throw error;
    }
  };

  // Publish event
  const handlePublish = async () => {
    setPublishing(true);

    await handleSubmit(
      async (values) => {
        try {
          await updateEvent(eventId, values);
          await publishEvent(eventId);

          setStatus("PUBLISHED");

          const publishedEvent = await getEventById(eventId);
          if (!publishedEvent?.slug) {
            throw new Error(
              "Event published, but its public URL could not be retrieved.",
            );
          }

          const publicUrl = `${window.location.origin}/event/${publishedEvent.slug}`;

          setPublishedUrl(publicUrl);
          setShowPublishDialog(true);

          toast.success("Your event is now published!");
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Unable to publish event",
          );
        } finally {
          setPublishing(false);
        }
      },
      () => {
        toast.error("Please fix the validation errors first.");
        setPublishing(false);
      },
    )();
  };

  // const handlePublish = async () => {
  //   setPublishing(true);

  //   await handleSubmit(async (values) => {
  //     try {
  //       await updateEvent(eventId, values);
  //       await publishEvent(eventId);

  //       // Fetch the published event to get its slug
  //       const publishedEvent = await getEventById(eventId);

  //       if (!publishedEvent?.slug) {
  //         throw new Error(
  //           "Event published, but its public URL could not be retrieved.",
  //         );
  //       }

  //       const publicUrl = `${window.location.origin}/event/${publishedEvent.slug}`;

  //       setPublishedUrl(publicUrl);
  //       setShowPublishDialog(true);
  //       setStatus("PUBLISHED");

  //       toast.success("Your event is now published!");
  //     } catch (error) {
  //       toast.error(
  //         error instanceof Error ? error.message : "Unable to publish event",
  //       );
  //     } finally {
  //       setPublishing(false);
  //     }
  //   });
  // };
  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-[#C0FF02]";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <BackButton
            fallbackHref="/events"
            label="Back to events"
            className="mb-4 hover:text-black"
          />

          <h1 className="text-3xl font-bold">Edit Event</h1>

          <p className="mt-2 text-gray-500">
            Update your event information and manage its status.
          </p>
        </div>

        <span className="w-fit rounded-full bg-gray-100 px-4 py-2 text-sm font-medium">
          {status}
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Basic information</h2>

            <p className="text-sm text-gray-500">
              Update your event title and description.
            </p>
          </div>

          <div>
            <label className={labelClass}>Event name *</label>

            <input {...register("name")} className={inputClass} />

            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Description *</label>

            <textarea
              {...register("description")}
              rows={4}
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

        {/* Event Images */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold">Event images</h2>

            <p className="text-sm text-gray-500">
              Upload a banner and logo for your public event page.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <ImageUpload
              label="Event Banner"
              purpose="EVENT_BANNER"
              eventId={eventId}
              value={event?.banner ?? ""}
              onUpload={(url: any) => handleImageUpload("banner", url)}
            />

            <ImageUpload
              label="Event Logo"
              purpose="EVENT_LOGO"
              eventId={eventId}
              value={event?.logo ?? ""}
              onUpload={(url: any) => handleImageUpload("logo", url)}
            />
          </div>
        </section>

        {/* Date and Location */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Date and location</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Start date *</label>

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
              <label className={labelClass}>End date *</label>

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

              <input {...register("venue")} className={inputClass} />
            </div>
          )}
        </section>

        {/* Organizer Details */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Organizer details</h2>

          <div>
            <label className={labelClass}>Organizer name *</label>

            <input {...register("organizerName")} className={inputClass} />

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
                type="email"
                {...register("contactEmail")}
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

              <input {...register("contactPhone")} className={inputClass} />
            </div>
          </div>
        </section>

        {/* Registration Settings */}
        <section className="space-y-5 rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Registration settings</h2>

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
              {...register("maxRegistrations", {
                setValueAs: (value) =>
                  value === "" ? undefined : Number(value),
              })}
              className={inputClass}
            />

            {errors.maxRegistrations && (
              <p className="mt-1 text-sm text-red-500">
                {errors.maxRegistrations.message}
              </p>
            )}
          </div>
        </section>

        {/* Save Changes */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C0FF02] px-6 py-3 font-semibold text-black hover:bg-[#a9e600] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>

      {/* Publish Section */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold">Publish your event</h2>

          <p className="mt-1 text-sm text-gray-500">
            Make your event page available to the public. Set up a landing page
            and add at least one ticket category before publishing.
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
            <Link
              href={`/events/${eventId}/landing-page`}
              className="text-primary underline-offset-4 hover:underline"
            >
              Set up landing page
            </Link>
            <Link
              href={`/events/${eventId}/tickets`}
              className="text-primary underline-offset-4 hover:underline"
            >
              Manage ticket categories
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePublish}
          disabled={
            publishing || status === "PUBLISHED" || status === "CANCELLED"
          }
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {publishing ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Globe size={18} />
          )}

          {status === "PUBLISHED" ? "Already published" : "Publish event"}
        </button>
      </section>

      {showPublishDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
                ✓
              </div>

              <h2 className="text-xl font-bold">
                Event Published Successfully!
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Your event is now live. Share this link with your audience.
              </p>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Your Public Event Link
            </label>

            <div className="flex gap-2">
              <input
                readOnly
                value={publishedUrl}
                className="min-w-0 flex-1 rounded-lg border bg-gray-50 px-3 py-2 text-sm"
              />

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(publishedUrl);
                    toast.success("Event link copied!");
                  } catch {
                    toast.error("Unable to copy link");
                  }
                }}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
              >
                Copy
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={publishedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                View Event
              </a>

              <button
                type="button"
                onClick={() => setShowPublishDialog(false)}
                className="flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
