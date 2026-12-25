"use client";

import { settingsPermissions } from "@/constants/settings-permissions";
import { usePermission } from "@/hooks/use-permission";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CheckCircle2,
  FileImage,
  Globe2,
  ImageIcon,
  Loader2,
  Palette,
  Save,
  SearchCheck,
  Settings2,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  publicSiteSettings,
  SiteSettingsPayload,
  siteSettingsSchema,
} from "@/modules/site-settings/site-settings.validation";
import { SiteAssetKind } from "@/modules/upload/upload.constants";
import {
  fetchSiteSettings,
  saveSiteSettings,
} from "@/services/site-settings.service";
import { uploadAsset } from "@/services/upload.service";

const defaults: SiteSettingsPayload = {
  general: {
    siteName: "VDS TDS Management",
    shortName: "VDS TDS",
    tagline: "Bangladesh VAT & Tax Management",
    description: "",
    siteUrl: "",
    adminEmail: "",
    supportPhone: "",
  },
  branding: {
    logoLight: "",
    logoDark: "",
    loginLogo: "",
    favicon: "",
    socialShareImage: "",
  },
  appearance: {
    primaryColor: "#4f46e5",
    primaryForegroundColor: "#ffffff",
    defaultTheme: "system",
    borderRadius: 0.625,
  },
  localization: {
    defaultLanguage: "en",
    timezone: "Asia/Dhaka",
    dateFormat: "dd MMM yyyy",
    currency: "BDT",
  },
  seo: {
    metaTitle: "VDS TDS Management",
    metaDescription: "",
    metaKeywords: "",
    allowSearchIndexing: false,
  },
  footer: { copyrightText: "", privacyPolicyUrl: "", termsUrl: "" },
  social: { facebookUrl: "", linkedinUrl: "", youtubeUrl: "" },
};

const assetUploadKey = ["site-settings", "asset-upload"];

function InputField({
  label,
  name,
  register,
  type = "text",
  step,
  required,
  placeholder,
}: any) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input
        id={name}
        type={type}
        step={step}
        placeholder={placeholder}
        {...register(name, { valueAsNumber: type === "number" })}
      />
    </div>
  );
}

function SectionCard({ icon: Icon, title, description, children }: any) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardHeader className="bg-muted/25 border-b">
        <div className="flex items-start gap-3">
          <div className="bg-primary/10 text-primary rounded-lg p-2">
            <Icon className="size-5" />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </CardContent>
    </Card>
  );
}

function AssetField({
  label,
  value,
  onChange,
  hint,
  assetKind,
  canEdit,
  square = false,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  hint: string;
  assetKind: SiteAssetKind;
  canEdit: boolean;
  square?: boolean;
}) {
  const { mutate: upload, isPending: isUploading } = useMutation({
    mutationKey: assetUploadKey,
    mutationFn: async (file: File) => {
      const response = await uploadAsset(file, "site-assets", assetKind);
      if (!response.data?.url) throw new Error("Upload returned no file path");
      return response.data.url;
    },
    onSuccess: (url) => {
      onChange(url);
      toast.success("Image uploaded. Save Site Settings to apply it.");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || error?.message || "Upload failed",
      );
    },
  });

  const handleFile = (file?: File) => {
    if (!canEdit || !file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }
    upload(file);
  };

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div>
        <Label>{label}</Label>
        <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
      </div>
      <div
        className={`bg-muted/30 flex items-center justify-center overflow-hidden rounded-lg border ${square ? "h-28" : "h-24"}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={`${label} preview`}
            className="max-h-full max-w-full object-contain p-2"
          />
        ) : (
          <ImageIcon className="text-muted-foreground/50 size-8" />
        )}
      </div>
      <Input
        value={value || ""}
        readOnly
        placeholder="Uploaded file path will appear here"
        className="bg-muted/30 text-xs"
      />
      {canEdit && (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            asChild
            disabled={!canEdit || isUploading}
          >
            <label className="cursor-pointer">
              {isUploading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Upload className="mr-2 size-4" />
              )}
              {isUploading ? "Uploading..." : "Upload"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/x-icon"
                className="hidden"
                disabled={!canEdit || isUploading}
                onChange={(event) => {
                  const input = event.currentTarget;
                  handleFile(input.files?.[0]);
                  input.value = "";
                }}
              />
            </label>
          </Button>
          {value && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onChange("")}
            >
              <Trash2 className="mr-2 size-4" /> Remove
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function SiteSettingsForm() {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission([settingsPermissions.site.update]);
  const queryClient = useQueryClient();
  const router = useRouter();
  const isUploading = useIsMutating({ mutationKey: assetUploadKey }) > 0;
  const form = useForm<SiteSettingsPayload>({
    disabled: !canEdit,
    resolver: zodResolver(siteSettingsSchema) as any,
    defaultValues: defaults,
  });
  const { register, control, handleSubmit, reset, setValue, formState } = form;
  const { dirtyFields, errors, isDirty } = formState;
  const hasUnsavedChanges = isDirty || Object.keys(dirtyFields).length > 0;
  const validationErrors = Object.entries(errors).flatMap(([section, fields]) =>
    Object.entries(fields).map(([field, error]) => ({
      key: `${section}.${field}`,
      label: field
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\bUrl\b/, "URL")
        .replace(/^./, (letter) => letter.toUpperCase()),
      message: error.message,
    })),
  );
  const branding = useWatch({ control, name: "branding" });
  const appearance = useWatch({ control, name: "appearance" });
  const localization = useWatch({ control, name: "localization" });
  const allowSearchIndexing = useWatch({
    control,
    name: "seo.allowSearchIndexing",
  });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["site-settings"],
    queryFn: fetchSiteSettings,
  });

  useEffect(() => {
    if (data?.data)
      reset(data.data, { keepDirtyValues: true, keepFieldsRef: true });
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: saveSiteSettings,
    onSuccess: async (response) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["site-settings"] }),
        queryClient.cancelQueries({ queryKey: ["public-site-settings"] }),
      ]);
      // Keep registrations for inputs that stay mounted across saves.
      reset(response.data, { keepFieldsRef: true });
      queryClient.setQueryData(["site-settings"], response);
      queryClient.setQueryData(["public-site-settings"], {
        ...response,
        data: publicSiteSettings(response.data),
      });
      router.refresh();
      toast.success(response.message || "Site settings saved successfully");
    },
    onError: (error: any) =>
      toast.error(
        error?.response?.data?.message || "Failed to save site settings",
      ),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Loader2 className="text-primary size-7 animate-spin" />
      </div>
    );
  }
  if (isError && !data) {
    return (
      <Card>
        <CardContent className="text-destructive py-12 text-center">
          Site settings could not be loaded.
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (canEdit && !mutation.isPending && !isUploading)
          mutation.mutate(values);
      })}
      className="space-y-6 pb-12"
    >
      <div className="bg-card flex flex-col gap-4 rounded-xl border p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="bg-primary text-primary-foreground rounded-xl p-3">
            <Palette className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Site Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Control site identity, uploaded brand assets, colors, localization
              and metadata.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!hasUnsavedChanges && !mutation.isPending && !isUploading && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="size-4" /> All changes saved
            </span>
          )}
          {canEdit && (
            <Button type="submit" disabled={mutation.isPending || isUploading}>
              <Save className="mr-2 size-4" />
              {mutation.isPending
                ? "Saving..."
                : isUploading
                  ? "Uploading..."
                  : "Save Site Settings"}
            </Button>
          )}
        </div>
      </div>

      {validationErrors.length > 0 && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm"
        >
          <p>Please correct these fields before saving.</p>
          <ul className="mt-1 list-disc pl-5">
            {validationErrors.map(({ key, label, message }) => (
              <li key={key}>
                {label} — {message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Tabs
        defaultValue="general"
        className="space-y-5"
        inert={mutation.isPending}
      >
        <TabsList className="bg-card h-auto w-full justify-start overflow-x-auto rounded-lg border p-1">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="branding">Logo & Branding</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="seo">SEO & Sharing</TabsTrigger>
          <TabsTrigger value="links">Footer & Social</TabsTrigger>
        </TabsList>

        <TabsContent
          value="general"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={Globe2}
            title="Site identity"
            description="Names and contact information used throughout the application."
          >
            <InputField
              label="Site name"
              name="general.siteName"
              register={register}
              required
            />
            <InputField
              label="Short name"
              name="general.shortName"
              register={register}
              required
            />
            <InputField
              label="Tagline"
              name="general.tagline"
              register={register}
            />
            <InputField
              label="Canonical site URL"
              name="general.siteUrl"
              register={register}
              placeholder="https://example.com"
            />
            <InputField
              label="Administrator email"
              name="general.adminEmail"
              register={register}
              type="email"
            />
            <InputField
              label="Support phone"
              name="general.supportPhone"
              register={register}
            />
            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label>Site description</Label>
              <Textarea rows={4} {...register("general.description")} />
            </div>
          </SectionCard>
          <SectionCard
            icon={Settings2}
            title="Localization"
            description="Default language, timezone, date presentation and currency."
          >
            <div className="space-y-2">
              <Label>Default language</Label>
              <Select
                disabled={!canEdit}
                value={localization.defaultLanguage}
                onValueChange={(value) =>
                  setValue(
                    "localization.defaultLanguage",
                    value as "en" | "bn",
                    { shouldDirty: true },
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="bn">বাংলা</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField
              label="Timezone"
              name="localization.timezone"
              register={register}
            />
            <InputField
              label="Date format"
              name="localization.dateFormat"
              register={register}
            />
            <InputField
              label="Currency"
              name="localization.currency"
              register={register}
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="branding"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={FileImage}
            title="Brand assets"
            description="Upload images up to 2 MB or use a public/hosted URL. Changes apply to the sidebar, login and browser tab."
          >
            <AssetField
              label="Light logo"
              canEdit={canEdit}
              assetKind="logo-light"
              value={branding.logoLight}
              hint="Primary logo for light backgrounds and sidebar."
              onChange={(value) =>
                setValue("branding.logoLight", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Dark logo"
              canEdit={canEdit}
              assetKind="logo-dark"
              value={branding.logoDark}
              hint="Alternative logo for dark theme."
              onChange={(value) =>
                setValue("branding.logoDark", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Login logo"
              canEdit={canEdit}
              assetKind="login-logo"
              value={branding.loginLogo}
              hint="Logo displayed on authentication screens."
              onChange={(value) =>
                setValue("branding.loginLogo", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Favicon"
              canEdit={canEdit}
              assetKind="favicon"
              value={branding.favicon}
              hint="Square PNG, SVG or ICO shown in the browser tab."
              square
              onChange={(value) =>
                setValue("branding.favicon", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Social share image"
              canEdit={canEdit}
              assetKind="social-share-image"
              value={branding.socialShareImage}
              hint="Recommended 1200×630 image for link previews."
              onChange={(value) =>
                setValue("branding.socialShareImage", value, {
                  shouldDirty: true,
                })
              }
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="appearance"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={Palette}
            title="Theme appearance"
            description="Global colors and shape applied immediately after saving."
          >
            <div className="space-y-2">
              <Label>Primary color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  disabled={!canEdit}
                  className="w-14 p-1"
                  value={appearance.primaryColor}
                  onChange={(event) =>
                    setValue("appearance.primaryColor", event.target.value, {
                      shouldDirty: true,
                    })
                  }
                />
                <Input {...register("appearance.primaryColor")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Primary text color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  disabled={!canEdit}
                  className="w-14 p-1"
                  value={appearance.primaryForegroundColor}
                  onChange={(event) =>
                    setValue(
                      "appearance.primaryForegroundColor",
                      event.target.value,
                      { shouldDirty: true },
                    )
                  }
                />
                <Input {...register("appearance.primaryForegroundColor")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Default theme</Label>
              <Select
                disabled={!canEdit}
                value={appearance.defaultTheme}
                onValueChange={(value) =>
                  setValue(
                    "appearance.defaultTheme",
                    value as "light" | "dark" | "system",
                    { shouldDirty: true },
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField
              label="Border radius (rem)"
              name="appearance.borderRadius"
              register={register}
              type="number"
              step="any"
            />
            <div className="flex items-center gap-3 rounded-lg border p-4 sm:col-span-2">
              <div
                className="size-12 rounded-lg"
                style={{ backgroundColor: appearance.primaryColor }}
              />
              <div>
                <p className="font-medium">Live color preview</p>
                <p className="text-muted-foreground text-xs">
                  Saved colors are applied to buttons, links and active
                  navigation.
                </p>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="seo"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={SearchCheck}
            title="Search metadata"
            description="Browser title and search-engine description defaults."
          >
            <InputField
              label="Meta title"
              name="seo.metaTitle"
              register={register}
            />
            <InputField
              label="Meta keywords"
              name="seo.metaKeywords"
              register={register}
            />
            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label>Meta description</Label>
              <Textarea rows={4} {...register("seo.metaDescription")} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-3">
              <div>
                <Label htmlFor="allowSearchIndexing">
                  Allow search indexing
                </Label>
                <p className="text-muted-foreground text-xs">
                  Keep disabled for a private administration portal.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="allowSearchIndexing"
                checked={allowSearchIndexing}
                onCheckedChange={(value) =>
                  setValue("seo.allowSearchIndexing", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="links"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={Share2}
            title="Footer and policy links"
            description="Public links and legal text used around the site."
          >
            <InputField
              label="Copyright text"
              name="footer.copyrightText"
              register={register}
            />
            <InputField
              label="Privacy policy URL"
              name="footer.privacyPolicyUrl"
              register={register}
            />
            <InputField
              label="Terms URL"
              name="footer.termsUrl"
              register={register}
            />
            <InputField
              label="Facebook URL"
              name="social.facebookUrl"
              register={register}
            />
            <InputField
              label="LinkedIn URL"
              name="social.linkedinUrl"
              register={register}
            />
            <InputField
              label="YouTube URL"
              name="social.youtubeUrl"
              register={register}
            />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </form>
  );
}
