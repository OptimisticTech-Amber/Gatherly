
import api from "@/lib/axios";
import type { DashboardOverview } from "@/types";

export async function getDashboardOverview() {
  const response = await api.get("/dashboard/overview");

  return response.data.data as DashboardOverview;
}
