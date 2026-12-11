
import api from "@/lib/axios";
import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  Organization,
  UpdateOrganizationInput,
} from "../types";

let refreshAccessTokenPromise: Promise<string> | null = null;

export const registerOrganization = async (
  payload: RegisterInput
) => {
  const { data } = await api.post<AuthResponse>(
    "/auth/register",
    payload
  );

  return data.data;
};

export const loginOrganization = async (
  payload: LoginInput
) => {
  const { data } = await api.post<AuthResponse>(
    "/auth/login",
    payload
  );

  return data.data;
};

export const refreshAccessToken = async () => {
  if (!refreshAccessTokenPromise) {
    refreshAccessTokenPromise = api
      .post<{
        success: boolean;
        data: {
          accessToken: string;
        };
      }>("/auth/refresh")
      .then(({ data }) => data.data.accessToken)
      .finally(() => {
        refreshAccessTokenPromise = null;
      });
  }

  return refreshAccessTokenPromise;
};

export const getCurrentOrganization = async () => {
  const { data } = await api.get<{
    success: boolean;
    data: {
      organization: Organization;
    };
  }>("/auth/me");

  return data.data.organization;
};

export const updateCurrentOrganization = async (
  payload: UpdateOrganizationInput,
) => {
  const { data } = await api.patch<{
    success: boolean;
    data: {
      organization: Organization;
    };
  }>("/auth/me", payload);

  return data.data.organization;
};

export const logoutOrganization = async () => {
  await api.post("/auth/logout");
};
