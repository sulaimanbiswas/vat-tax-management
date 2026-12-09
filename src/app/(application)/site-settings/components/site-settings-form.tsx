"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { useEffect, useState } from "react";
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

function InputField({
  label,
  name,
  register,
  type = "text",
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
        placeholder={placeholder}
        {...register(name)}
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
  square = false,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  hint: string;
  assetKind: SiteAssetKind;
  square?: boolean;
}) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }
    try {
      setIsUploading(true);
      const response = await uploadAsset(file, "site-assets", assetKind);
      if (!response.data?.url) throw new Error("Upload returned no file path");
      onChange(response.data.url);
      toast.success("Image stored in uploads/site-assets");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || error?.message || "Upload failed",
      );
    } finally {
      setIsUploading(false);
    }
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
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          asChild
          disabled={isUploading}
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
              disabled={isUploading}
              onChange={async (event) => {
                const input = event.currentTarget;
                await handleFile(input.files?.[0]);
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
    </div>
  );
}

export default function SiteSettingsForm() {
  const queryClient = useQueryClient();
  const form = useForm<SiteSettingsPayload>({
    resolver: zodResolver(siteSettingsSchema) as any,
    defaultValues: defaults,
  });
  const { register, control, handleSubmit, reset, setValue, formState } = form;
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
    if (data?.data) reset(data.data);
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: saveSiteSettings,
    onSuccess: (response) => {
      toast.success(response.message || "Site settings saved successfully");
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["public-site-settings"] });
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
  if (isError) {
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
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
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
          {!formState.isDirty && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="size-4" /> All changes saved
            </span>
          )}
          <Button type="submit" disabled={mutation.isPending}>
            <Save className="mr-2 size-4" />
            {mutation.isPending ? "Saving..." : "Save Site Settings"}
          </Button>
        </div>
      </div>

      {Object.keys(formState.errors).length > 0 && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm">
          Please review the invalid site-setting fields before saving.
        </div>
      )}

      <Tabs defaultValue="general" className="space-y-5">
        <TabsList className="bg-card h-auto w-full justify-start overflow-x-auto rounded-lg border p-1">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="branding">Logo & Branding</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="seo">SEO & Sharing</TabsTrigger>
          <TabsTrigger value="links">Footer & Social</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-5">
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

        <TabsContent value="branding" className="space-y-5">
          <SectionCard
            icon={FileImage}
            title="Brand assets"
            description="Upload images up to 2 MB or use a public/hosted URL. Changes apply to the sidebar, login and browser tab."
          >
            <AssetField
              label="Light logo"
              assetKind="logo-light"
              value={branding.logoLight}
              hint="Primary logo for light backgrounds and sidebar."
              onChange={(value) =>
                setValue("branding.logoLight", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Dark logo"
              assetKind="logo-dark"
              value={branding.logoDark}
              hint="Alternative logo for dark theme."
              onChange={(value) =>
                setValue("branding.logoDark", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Login logo"
              assetKind="login-logo"
              value={branding.loginLogo}
              hint="Logo displayed on authentication screens."
              onChange={(value) =>
                setValue("branding.loginLogo", value, { shouldDirty: true })
              }
            />
            <AssetField
              label="Favicon"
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

        <TabsContent value="appearance" className="space-y-5">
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

        <TabsContent value="seo" className="space-y-5">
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

        <TabsContent value="links" className="space-y-5">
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
