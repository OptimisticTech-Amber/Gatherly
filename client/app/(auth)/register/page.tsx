"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { registerOrganization } from "@/services/auth_services";
import { useAuthStore } from "@/store/store_auth";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),

  email: z.string().trim().email("Enter a valid email address"),

  phone: z.string().trim().min(10, "Enter a valid phone number"),

  password: z.string().min(8, "Password must contain at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();

  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const result = await registerOrganization(values);

      setAuth(result.accessToken, result.organization);

      toast.success("Account created successfully!");

      router.replace("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="text-3xl font-bold">Create an account</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div>
          <label>Organization Name</label>
          <input
            {...register("name")}
            className="w-full rounded-lg border p-3"
            placeholder="Your organization"
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label>Email Address</label>
          <input
            {...register("email")}
            type="email"
            className="w-full rounded-lg border p-3"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label>Phone Number</label>
          <input
            {...register("phone")}
            className="w-full rounded-lg border p-3"
            placeholder="9876543210"
          />
          {errors.phone && (
            <p className="text-sm text-red-500">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label>Password</label>
          <input
            {...register("password")}
            type="password"
            className="w-full rounded-lg border p-3"
            placeholder="At least 8 characters"
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-[#6D4AFF] p-3 font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </div>
  );
}
