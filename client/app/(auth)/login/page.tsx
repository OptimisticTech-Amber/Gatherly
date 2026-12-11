"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useState } from "react";
import { Eye, EyeOff, CalendarDays } from "lucide-react";
import { z } from "zod";
import { loginOrganization } from "@/services/auth_services";
import { useAuthStore } from "@/store/store_auth";
import Image from "next/image";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),

  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();

  const setAuth = useAuthStore((state) => state.setAuth);

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await loginOrganization(values);

      setAuth(result.accessToken, result.organization);

      toast.success("Welcome back!");

      router.replace("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left section */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#C0FF02] p-12 lg:flex">
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold bg-black rounded-2xl"
        >
          <img src="./logo.png" alt="logo" width={40} height={40} />
          Gatherly
        </Link>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-5xl font-bold leading-tight text-black">
            Every event starts with a great experience.
          </h1>

          <p className="mt-6 text-lg text-black/70">
            Create memorable events, manage registrations, and bring your
            community together with Gatherly.
          </p>
        </div>

        <p className="text-sm text-black/60">
          © 2026 Gatherly. All rights reserved.
        </p>

        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full border-[50px] border-black/5" />
      </section>

      {/* Right section */}
      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="text-2xl font-bold lg:hidden text-black">
            Gatherly<span className="text-[#C0FF02]">.</span>
          </Link>

          <div className="mt-10">
            <h2 className="text-3xl font-bold tracking-tight">Welcome back!</h2>

            <p className="mt-2 text-gray-500">
              Sign in to continue managing your events.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                {...register("email")}
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-[#C0FF02]"
              />

              {errors.email && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium">Password</label>
              </div>

              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 outline-none transition focus:border-black focus:ring-2 focus:ring-[#C0FF02]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#C0FF02] py-3 font-semibold text-black transition hover:bg-[#a9e600] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-white underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
