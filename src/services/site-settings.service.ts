import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { SiteSettingsPayload } from "@/modules/site-settings/site-settings.validation";

export const fetchSiteSettings = async () => {
  const response =
    await api.get<IApiResponse<SiteSettingsPayload>>("/site-settings");
  return response.data;
};

export const fetchPublicSiteSettings = async () => {
  const response = await fetch("/api/public/site-settings", {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Failed to load site settings");
  return (await response.json()) as IApiResponse<SiteSettingsPayload>;
};

export const saveSiteSettings = async (payload: SiteSettingsPayload) => {
  const response = await api.patch<IApiResponse<SiteSettingsPayload>>(
    "/site-settings",
    payload,
  );
  return response.data;
};
