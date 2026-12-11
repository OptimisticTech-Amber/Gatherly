"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Building2, LoaderCircle, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  getCurrentOrganization,
  updateCurrentOrganization,
} from "@/services/auth_services";
import { useAuthStore } from "@/store/store_auth";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const organization = useAuthStore((state) => state.organization);
  const setOrganization = useAuthStore((state) => state.setOrganization);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    let active = true;

    getCurrentOrganization()
      .then((currentOrganization) => {
        if (!active) return;
        setOrganization(currentOrganization);
        reset({
          name: currentOrganization.name,
          email: currentOrganization.email,
          phone: currentOrganization.phone,
        });
      })
      .catch(() => {
        if (active) {
          setLoadError("Unable to load your organization profile. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reset, setOrganization]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSaveMessage("");
    setSaveError("");

    try {
      const updatedOrganization = await updateCurrentOrganization(
        values,
      );
      setOrganization(updatedOrganization);
      reset({
        name: updatedOrganization.name,
        email: updatedOrganization.email,
        phone: updatedOrganization.phone,
      });
      setSaveMessage("Your organization profile has been updated.");
    } catch (error) {
      const responseMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setSaveError(
        responseMessage || "Unable to save changes. Please try again.",
      );
    }
  };

  const initial = organization?.name.trim().charAt(0).toUpperCase() || "G";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-sm font-medium text-[#C0FF02]">Workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your organization profile and contact details.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center gap-4 border-b border-white/10 px-6 py-5">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#C0FF02]/10 text-[#C0FF02]">
            <Building2 size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-white">Organization profile</h2>
            <p className="mt-1 text-sm text-slate-400">
              These details are used to identify your workspace.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-slate-400">
            <LoaderCircle className="animate-spin" size={18} />
            Loading profile...
          </div>
        ) : loadError ? (
          <p role="alert" className="px-6 py-8 text-sm text-rose-300">
            {loadError}
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-white/10 text-lg font-semibold text-white">
                {initial}
              </div>
              <div>
                <p className="font-medium text-white">
                  {organization?.name || "Your organization"}
                </p>
                <p className="text-sm text-slate-400">Organization account</p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-200">
                <span>Organization name</span>
                <input
                  {...register("name")}
                  autoComplete="organization"
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-white outline-none transition placeholder:text-slate-500 focus:border-[#C0FF02]/60"
                />
                {errors.name && (
                  <span className="block text-xs text-rose-300">
                    {errors.name.message}
                  </span>
                )}
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-200">
                <span>Contact email</span>
                <input
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-white outline-none transition placeholder:text-slate-500 focus:border-[#C0FF02]/60"
                />
                {errors.email && (
                  <span className="block text-xs text-rose-300">
                    {errors.email.message}
                  </span>
                )}
              </label>

              <label className="space-y-2 text-sm font-medium text-slate-200">
                <span>Phone number</span>
                <input
                  {...register("phone")}
                  type="tel"
                  autoComplete="tel"
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-white outline-none transition placeholder:text-slate-500 focus:border-[#C0FF02]/60"
                />
                {errors.phone && (
                  <span className="block text-xs text-rose-300">
                    {errors.phone.message}
                  </span>
                )}
              </label>
            </div>

            {saveMessage && (
              <p role="status" className="text-sm text-[#C0FF02]">
                {saveMessage}
              </p>
            )}
            {saveError && (
              <p role="alert" className="text-sm text-rose-300">
                {saveError}
              </p>
            )}

            <div className="flex justify-end border-t border-white/10 pt-5">
              <button
                type="submit"
                disabled={isSubmitting || !isDirty}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C0FF02] px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-[#d0ff45] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <LoaderCircle className="animate-spin" size={16} />
                ) : (
                  <Save size={16} />
                )}
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
          <UserRound size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-white">Account access</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your account is secured with the email and password used to sign in.
            Password management is not available here yet.
          </p>
        </div>
      </section>
    </div>
  );
}
