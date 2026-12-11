
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  landingPageSchema,
  sectionSchema,
  type LandingPageFormValues,
  type SectionFormValues,
} from "@/schemas/landing_page_schema";

import {
  getLandingPage,
  updateLandingPage,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
} from "@/services/landing_page_services";

import type {
  LandingPage,
  LandingPageSection,
  SectionType,
} from "@/types";
import BackButton from "@/components/ui/back_button";

const sectionTypes: SectionType[] = [
  "HERO",
  "ABOUT",
  "SCHEDULE",
  "SPEAKERS",
  "SPONSORS",
  "VENUE",
  "FAQS",
  "CONTACT",
];

export default function LandingPageBuilder() {
  const params = useParams();
  const eventId = params.id as string;

  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingSection, setEditingSection] =
    useState<LandingPageSection | null>(null);

  const [showSectionForm, setShowSectionForm] = useState(false);

  const themeForm = useForm<LandingPageFormValues>({
    resolver: zodResolver(landingPageSchema),
    defaultValues: {
      template: "modern",
      primaryColor: "#6D4AFF",
      backgroundColor: "#FFFFFF",
      fontFamily: "Inter",
    },
  });

  const sectionForm = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      type: "ABOUT",
      title: "",
      description: "",
      details: "",
    },
  });

  // Load landing page
  useEffect(() => {
    async function loadPage() {
      try {
        const data = await getLandingPage(eventId);

        setPage(data);

        themeForm.reset({
          template: data.template,
          primaryColor: data.primaryColor,
          backgroundColor: data.backgroundColor,
          fontFamily: data.fontFamily,
        });
      } catch {
        toast.error("Unable to load landing page");
      } finally {
        setLoading(false);
      }
    }

    if (eventId) loadPage();
  }, [eventId, themeForm]);

  // Save theme settings
  const saveTheme = async (values: LandingPageFormValues) => {
    try {
      setSaving(true);

      const updated = await updateLandingPage(eventId, values);

      setPage((current: any) =>
        current ? { ...current, ...updated } : current
      );

      toast.success("Page theme updated");
    } catch {
      toast.error("Unable to save page theme");
    } finally {
      setSaving(false);
    }
  };

  // Open add section form
  const openAddSection = () => {
    setEditingSection(null);

    sectionForm.reset({
      type: "ABOUT",
      title: "",
      description: "",
      details: "",
    });

    setShowSectionForm(true);
  };

  // Open edit section form
  const openEditSection = (section: LandingPageSection) => {
    setEditingSection(section);

    sectionForm.reset({
      type: section.type,
      title: section.title ?? "",
      description: String(section.content.description ?? ""),
      details: String(section.content.details ?? ""),
    });

    setShowSectionForm(true);
  };

  // Save section
  const saveSection = async (values: SectionFormValues) => {
    if (!page) return;

    const payload = {
      title: values.title,
      content: {
        description: values.description ?? "",
        details: values.details ?? "",
      },
    };

    try {
      setSaving(true);

      if (editingSection) {
        await updateSection(eventId, editingSection.id, payload);

        setPage({
          ...page,
          sections: page.sections.map((section: any) =>
            section.id === editingSection.id
              ? {
                  ...section,
                  ...payload,
                }
              : section
          ),
        });

        toast.success("Section updated");
      } else {
        const created = await createSection(eventId, {
          ...payload,
          type: values.type,
          position: page.sections.length,
        });

        setPage({
          ...page,
          sections: [...page.sections, created],
        });

        toast.success("Section added");
      }

      setShowSectionForm(false);
      setEditingSection(null);
      sectionForm.reset();
    } catch {
      toast.error("Unable to save section");
    } finally {
      setSaving(false);
    }
  };

  // Delete section
  const removeSection = async (sectionId: string) => {
    if (!page || !confirm("Delete this section?")) return;

    try {
      await deleteSection(eventId, sectionId);

      setPage({
        ...page,
        sections: page.sections.filter(
          (section: any) => section.id !== sectionId
        ),
      });

      toast.success("Section deleted");
    } catch {
      toast.error("Unable to delete section");
    }
  };

  // Toggle section visibility
  const toggleVisibility = async (section: LandingPageSection) => {
    if (!page) return;

    const nextVisibility = !section.isVisible;

    try {
      await updateSection(eventId, section.id, {
        isVisible: nextVisibility,
      });

      setPage({
        ...page,
        sections: page.sections.map((item: any) =>
          item.id === section.id
            ? { ...item, isVisible: nextVisibility }
            : item
        ),
      });
    } catch {
      toast.error("Unable to update section visibility");
    }
  };

  // Reorder sections
  const moveSection = async (
    index: number,
    direction: "up" | "down"
  ) => {
    if (!page) return;

    const nextIndex =
      direction === "up" ? index - 1 : index + 1;

    if (nextIndex < 0 || nextIndex >= page.sections.length) {
      return;
    }

    const reordered = [...page.sections];

    [reordered[index], reordered[nextIndex]] = [
      reordered[nextIndex],
      reordered[index],
    ];

    setPage({ ...page, sections: reordered });

    try {
      await reorderSections(
        eventId,
        reordered.map((section) => section.id)
      );
    } catch {
      setPage({ ...page, sections: page.sections });
      toast.error("Unable to reorder sections");
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        Loading landing page...
      </div>
    );
  }

  if (!page) {
    return (
      <div className="p-8">
        Unable to load this event's landing page.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">

      {/* Header with Preview button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <BackButton
            fallbackHref={`/events/${eventId}/edit`}
            label="Back"
            className="mb-4"
          />
          <h1 className="text-2xl font-bold">
            Landing Page Builder
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Customize your event page and manage its sections.
          </p>
        </div>

        <Link
          href={`/events/${eventId}/preview`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
        >
          Preview page
        </Link>
      </div>

      {/* Theme settings */}
      <section className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Page Appearance
        </h2>

        <form
          onSubmit={themeForm.handleSubmit(saveTheme)}
          className="grid gap-5 md:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Template
            </label>

            <select
              {...themeForm.register("template")}
              className="w-full rounded-md border p-2"
            >
              <option value="modern">Modern</option>
              <option value="minimal">Minimal</option>
              <option value="conference">Conference</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Font Family
            </label>

            <select
              {...themeForm.register("fontFamily")}
              className="w-full rounded-md border p-2"
            >
              {[
                "Inter",
                "Roboto",
                "Poppins",
                "Montserrat",
                "Open Sans",
              ].map((font) => (
                <option key={font} value={font}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Primary Color
            </label>

            <input
              type="color"
              {...themeForm.register("primaryColor")}
              className="h-10 w-full cursor-pointer rounded-md border p-1"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Background Color
            </label>

            <input
              type="color"
              {...themeForm.register("backgroundColor")}
              className="h-10 w-full cursor-pointer rounded-md border p-1"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2 text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Appearance"}
            </button>
          </div>
        </form>
      </section>

      {/* Sections */}
      <section className="rounded-xl border bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Page Sections
            </h2>

            <p className="text-sm text-muted-foreground">
              Add sections and arrange their display order.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddSection}
            className="rounded-md bg-primary px-4 py-2 text-sm text-white"
          >
            + Add Section
          </button>
        </div>

        <div className="space-y-3">
          {page.sections
            .slice()
            .sort((a: any, b: any) => a.position - b.position)
            .map((section: any, index: number) => (
              <div
                key={section.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div>
                  <p className="font-medium">
                    {section.title}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {section.type} ·{" "}
                    {section.isVisible ? "Visible" : "Hidden"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveSection(index, "up")}
                    disabled={index === 0}
                    className="rounded border px-3 py-1 disabled:opacity-30"
                    aria-label="Move section up"
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    onClick={() => moveSection(index, "down")}
                    disabled={index === page.sections.length - 1}
                    className="rounded border px-3 py-1 disabled:opacity-30"
                    aria-label="Move section down"
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleVisibility(section)}
                    className="rounded border px-3 py-1 text-sm"
                  >
                    {section.isVisible ? "Hide" : "Show"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditSection(section)}
                    className="rounded border px-3 py-1 text-sm"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => removeSection(section.id)}
                    className="rounded border border-red-300 px-3 py-1 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

          {page.sections.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No sections added yet. Start by adding your first section.
            </p>
          )}
        </div>
      </section>

      {/* Section form */}
      {showSectionForm && (
        <section className="rounded-xl border bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold">
            {editingSection ? "Edit Section" : "Add New Section"}
          </h2>

          <form
            onSubmit={sectionForm.handleSubmit(saveSection)}
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-sm font-medium">
                Section Type
              </label>

              <select
                {...sectionForm.register("type")}
                disabled={!!editingSection}
                className="w-full rounded-md border p-2"
              >
                {sectionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Section Title
              </label>

              <input
                {...sectionForm.register("title")}
                placeholder="Enter section title"
                className="w-full rounded-md border p-2"
              />

              <p className="text-sm text-red-500">
                {sectionForm.formState.errors.title?.message}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                {...sectionForm.register("description")}
                rows={4}
                placeholder="Describe this section..."
                className="w-full rounded-md border p-2"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Additional Details
              </label>

              <textarea
                {...sectionForm.register("details")}
                rows={3}
                placeholder="Add any additional information..."
                className="w-full rounded-md border p-2"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-primary px-5 py-2 text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Section"}
              </button>

              <button
                type="button"
                onClick={() => setShowSectionForm(false)}
                className="rounded-md border px-5 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
