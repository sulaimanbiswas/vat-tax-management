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
  BadgeCheck,
  CheckCircle2,
  FileCheck2,
  FileImage,
  Files,
  ImageIcon,
  Landmark,
  Loader2,
  Printer,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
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
  DocumentSettingsPayload,
  documentSettingsSchema,
} from "@/modules/document-settings/document-settings.validation";
import {
  fetchDocumentSettings,
  saveDocumentSettings,
} from "@/services/document-settings.service";
import { DocumentAssetKind } from "@/modules/upload/upload.constants";
import { paperSizeNames, paperSizes, type PaperSize } from "@/lib/paper-sizes";
import { CustomPaperSizes } from "./custom-paper-sizes";
import { uploadAsset } from "@/services/upload.service";

const assetUploadKey = ["document-settings", "asset-upload"];

const defaults: DocumentSettingsPayload = {
  fiscal: {
    fiscalYearStartMonth: 7,
    timezone: "Asia/Dhaka",
    currency: "BDT",
    locale: "bn-BD",
    decimalPlaces: 2,
  },
  numbering: {
    mushak66Prefix: "M66",
    mushak66NextSequence: 1,
    sequencePadding: 6,
    resetSequenceEachFiscalYear: true,
  },
  assets: {
    governmentLogoUrl: "",
    companyLogoUrl: "",
    signatureUrl: "",
    sealUrl: "",
  },
  printing: {
    fontFamily: "Kalpurush",
    paperSize: "A4",
    orientation: "portrait",
    marginMm: 10,
    customPaperSizes: [],
    showCopyLabel: false,
    footerNote: "",
  },
  compliance: {
    certificateRetentionYears: 5,
    requireBinForMushak66: true,
    requireAuthorizedOfficer: true,
  },
  notifications: {
    complianceEmail: "",
    reminderDaysBeforeDue: 7,
    emailOnDocumentIssue: false,
  },
};

function InputField({ label, name, register, type = "text", required }: any) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input id={name} type={type} {...register(name)} />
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

function DocumentAssetField({
  label,
  value,
  hint,
  onChange,
  assetKind,
  canEdit,
  square = false,
}: {
  label: string;
  value?: string;
  hint: string;
  onChange: (value: string) => void;
  assetKind: DocumentAssetKind;
  canEdit: boolean;
  square?: boolean;
}) {
  const upload = useMutation({
    mutationKey: assetUploadKey,
    mutationFn: (file: File) => uploadAsset(file, "document-assets", assetKind),
  });
  const isUploading = upload.isPending;

  const readFile = async (file?: File) => {
    if (!canEdit || !file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }
    try {
      const response = await upload.mutateAsync(file);
      if (!response.data?.url) throw new Error("Upload returned no file path");
      onChange(response.data.url);
      toast.success("Image stored in uploads/document-assets");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || error?.message || "Upload failed",
      );
    }
  };

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div>
        <Label>{label}</Label>
        <p className="text-muted-foreground mt-1 text-xs leading-4">{hint}</p>
      </div>
      <div
        className={`bg-muted/30 flex items-center justify-center overflow-hidden rounded-lg border ${
          square ? "h-32" : "h-28"
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={`${label} preview`}
            className="max-h-full max-w-full object-contain p-2"
          />
        ) : (
          <ImageIcon className="text-muted-foreground/40 size-9" />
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
                onChange={async (event) => {
                  const input = event.currentTarget;
                  await readFile(input.files?.[0]);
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

export default function DocumentSettingsForm() {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission([settingsPermissions.document.update]);
  const queryClient = useQueryClient();
  const isUploading = useIsMutating({ mutationKey: assetUploadKey }) > 0;
  const form = useForm<DocumentSettingsPayload>({
    disabled: !canEdit,
    resolver: zodResolver(documentSettingsSchema) as any,
    defaultValues: defaults,
  });
  const { register, control, setValue, reset, handleSubmit, formState } = form;
  const { dirtyFields, isDirty } = formState;
  const hasUnsavedChanges = isDirty || Object.keys(dirtyFields).length > 0;
  const numbering = useWatch({ control, name: "numbering" });
  const assets = useWatch({ control, name: "assets" });
  const printing = useWatch({ control, name: "printing" });
  const customSizes =
    useWatch({ control, name: "printing.customPaperSizes" }) ?? [];
  const compliance = useWatch({ control, name: "compliance" });
  const notifications = useWatch({ control, name: "notifications" });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["document-settings"],
    queryFn: fetchDocumentSettings,
  });

  useEffect(() => {
    if (data?.data)
      reset(data.data, { keepDirtyValues: true, keepFieldsRef: true });
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: saveDocumentSettings,
    onSuccess: async (response) => {
      await queryClient.cancelQueries({ queryKey: ["document-settings"] });
      reset(response.data, { keepFieldsRef: true });
      toast.success(response.message || "Document settings saved successfully");
      queryClient.setQueryData(["document-settings"], response);
      void queryClient.invalidateQueries({ queryKey: ["tax-document"] });
      void queryClient.invalidateQueries({ queryKey: ["tds-return-preview"] });
    },
    onError: (error: any) =>
      toast.error(
        error?.response?.data?.message || "Failed to save document settings",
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
          Document settings could not be loaded.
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
            <Files className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Document Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Statutory numbering, government assets, print policy and
              compliance controls.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!hasUnsavedChanges && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="size-4" /> All changes saved
            </span>
          )}
          {canEdit && (
            <Button type="submit" disabled={mutation.isPending || isUploading}>
              <Save className="mr-2 size-4" />
              {mutation.isPending ? "Saving..." : "Save Document Settings"}
            </Button>
          )}
        </div>
      </div>

      {Object.keys(formState.errors).length > 0 && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm">
          Please review the invalid document-setting fields before saving.
        </div>
      )}

      <Tabs
        inert={mutation.isPending}
        defaultValue="numbering"
        className="space-y-5"
      >
        <TabsList className="bg-card h-auto w-full justify-start overflow-x-auto rounded-lg border p-1">
          <TabsTrigger value="numbering">Fiscal & Numbering</TabsTrigger>
          <TabsTrigger value="assets">Official Assets</TabsTrigger>
          <TabsTrigger value="printing">Print Layout</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent
          value="numbering"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={FileCheck2}
            title="Mushak 6.6 numbering"
            description="The next certificate uses at least the configured sequence and advances past existing numbers."
          >
            <InputField
              label="Certificate prefix"
              name="numbering.mushak66Prefix"
              register={register}
              required
            />
            <InputField
              label="Minimum next sequence"
              name="numbering.mushak66NextSequence"
              register={register}
              type="number"
            />
            <InputField
              label="Sequence padding"
              name="numbering.sequencePadding"
              register={register}
              type="number"
            />
            <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-3">
              <div>
                <Label htmlFor="resetSequenceEachFiscalYear">
                  Reset every fiscal year
                </Label>
                <p className="text-muted-foreground text-xs">
                  Maintains a separate auditable sequence per Bangladesh fiscal
                  year.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="resetSequenceEachFiscalYear"
                checked={numbering.resetSequenceEachFiscalYear}
                onCheckedChange={(value) =>
                  setValue("numbering.resetSequenceEachFiscalYear", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
          </SectionCard>

          <SectionCard
            icon={Landmark}
            title="Fiscal defaults"
            description="Calendar, locale and amount defaults for statutory documents."
          >
            <InputField
              label="Fiscal year starts (month)"
              name="fiscal.fiscalYearStartMonth"
              register={register}
              type="number"
            />
            <InputField
              label="Timezone"
              name="fiscal.timezone"
              register={register}
            />
            <InputField
              label="Currency"
              name="fiscal.currency"
              register={register}
            />
            <InputField
              label="Locale"
              name="fiscal.locale"
              register={register}
            />
            <InputField
              label="Decimal places"
              name="fiscal.decimalPlaces"
              register={register}
              type="number"
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="assets"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={FileImage}
            title="Official document assets"
            description="Upload transparent, high-resolution files. Each image is snapshotted when a document is issued."
          >
            <DocumentAssetField
              label="Bangladesh Government emblem"
              canEdit={canEdit}
              assetKind="government-emblem"
              value={assets.governmentLogoUrl}
              hint="Used at the top-left of Mushak 6.6."
              square
              onChange={(value) =>
                setValue("assets.governmentLogoUrl", value, {
                  shouldDirty: true,
                })
              }
            />
            <DocumentAssetField
              label="Company document logo"
              canEdit={canEdit}
              assetKind="company-logo"
              value={assets.companyLogoUrl}
              hint="Shown in TDS certificate headers."
              onChange={(value) =>
                setValue("assets.companyLogoUrl", value, { shouldDirty: true })
              }
            />
            <DocumentAssetField
              label="Authorized signature"
              canEdit={canEdit}
              assetKind="authorized-signature"
              value={assets.signatureUrl}
              hint="Used when the issuing user has no signature."
              onChange={(value) =>
                setValue("assets.signatureUrl", value, { shouldDirty: true })
              }
            />
            <DocumentAssetField
              label="Official seal"
              canEdit={canEdit}
              assetKind="official-seal"
              value={assets.sealUrl}
              hint="Used when the issuing user has no seal."
              square
              onChange={(value) =>
                setValue("assets.sealUrl", value, { shouldDirty: true })
              }
            />
          </SectionCard>
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            Upload only an authorized government emblem and approved
            signature/seal. The company logo is intentionally not placed on
            Mushak 6.6 because it is an NBR statutory layout.
          </div>
        </TabsContent>

        <TabsContent
          value="printing"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={Printer}
            title="Print layout"
            description="Document typography, paper and print presentation defaults."
          >
            <div className="space-y-2">
              <Label>Bangla document font</Label>
              <Select value={printing.fontFamily} disabled>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kalpurush">
                    Kalpurush (self-hosted)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="default-paper-size">Default paper size</Label>
              <Select
                disabled={!canEdit}
                value={printing.customPaperSizeId || printing.paperSize}
                onValueChange={(value) => {
                  if (Object.hasOwn(paperSizes, value)) {
                    setValue("printing.paperSize", value as PaperSize, {
                      shouldDirty: true,
                    });
                    setValue("printing.customPaperSizeId", undefined, {
                      shouldDirty: true,
                    });
                  } else {
                    setValue("printing.customPaperSizeId", value, {
                      shouldDirty: true,
                    });
                  }
                }}
              >
                <SelectTrigger className="w-full" id="default-paper-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paperSizeNames.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                  {customSizes
                    .filter(({ name }) => name.trim())
                    .map(({ id, name }) => (
                      <SelectItem key={id} value={id}>
                        {name.trim()}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {formState.errors.printing?.customPaperSizeId && (
                <p role="alert" className="text-destructive text-xs">
                  {formState.errors.printing.customPaperSizeId.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Orientation</Label>
              <Select
                disabled={!canEdit}
                value={printing.orientation}
                onValueChange={(value) =>
                  setValue(
                    "printing.orientation",
                    value as "portrait" | "landscape",
                    { shouldDirty: true },
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField
              label="Standard paper margin (mm)"
              name="printing.marginMm"
              register={register}
              type="number"
            />
            <div className="flex items-center justify-between rounded-lg border p-3 sm:col-span-2">
              <div>
                <Label htmlFor="showCopyLabel">Show copy label</Label>
                <p className="text-muted-foreground text-xs">
                  Displays office/supplier copy information on supported forms.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="showCopyLabel"
                checked={printing.showCopyLabel}
                onCheckedChange={(value) =>
                  setValue("printing.showCopyLabel", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label>Statutory footer note</Label>
              <Textarea rows={4} {...register("printing.footerNote")} />
            </div>
            <CustomPaperSizes
              form={form}
              canEdit={canEdit}
              sizes={customSizes}
              saving={mutation.isPending}
              saveDisabled={!hasUnsavedChanges || isUploading}
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="compliance"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={ShieldCheck}
            title="Issuance controls"
            description="Required data and statutory retention safeguards."
          >
            <InputField
              label="Certificate retention (years)"
              name="compliance.certificateRetentionYears"
              register={register}
              type="number"
            />
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="requireBin">Require company BIN</Label>
                <p className="text-muted-foreground text-xs">
                  Blocks issuance when Company Settings has no BIN.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="requireBin"
                checked={compliance.requireBinForMushak66}
                onCheckedChange={(value) =>
                  setValue("compliance.requireBinForMushak66", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="requireAuthorizedOfficer">
                  Require authorized officer
                </Label>
                <p className="text-muted-foreground text-xs">
                  Requires the issuing user&apos;s name and designation for
                  Mushak 6.6.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="requireAuthorizedOfficer"
                checked={compliance.requireAuthorizedOfficer}
                onCheckedChange={(value) =>
                  setValue("compliance.requireAuthorizedOfficer", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
          </SectionCard>
          <SectionCard
            icon={BadgeCheck}
            title="Compliance notifications"
            description="Send issuance notices to the compliance email. Deadline reminders require a due-date workflow."
          >
            <InputField
              label="Compliance email"
              name="notifications.complianceEmail"
              register={register}
              type="email"
            />
            <InputField
              label="Reminder lead time (days)"
              name="notifications.reminderDaysBeforeDue"
              register={register}
              type="number"
            />
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="emailOnDocumentIssue">Email on issue</Label>
                <p className="text-muted-foreground text-xs">
                  Send a notification to the compliance email or the site admin
                  email after issuance.
                </p>
              </div>
              <Switch
                disabled={!canEdit}
                id="emailOnDocumentIssue"
                checked={notifications.emailOnDocumentIssue}
                onCheckedChange={(value) =>
                  setValue("notifications.emailOnDocumentIssue", value, {
                    shouldDirty: true,
                  })
                }
              />
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </form>
  );
}
