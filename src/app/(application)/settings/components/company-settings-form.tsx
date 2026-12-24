"use client";

import { settingsPermissions } from "@/constants/settings-permissions";
import { usePermission } from "@/hooks/use-permission";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  Landmark,
  Loader2,
  MapPin,
  ReceiptText,
  Save,
  Settings2,
  UserRoundCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  companySettingsSchema,
  type CompanySettingsPayload,
} from "@/modules/company-settings/company-settings.validation";
import {
  fetchCompanySettings,
  saveCompanySettings,
} from "@/services/company-settings.service";
import { DatePicker } from "@/components/partial/date-picker";

const defaults = {
  company: {
    legalName: "",
    tradingName: "",
    nameBangla: "",
    organizationType: "",
    businessNature: "",
    incorporationNo: "",
    incorporationDate: "",
    tradeLicenseNo: "",
    tradeLicenseExpiry: "",
    website: "",
    email: "",
    phone: "",
  },
  tax: {
    bin: "",
    tin: "",
    vatRegistrationDate: "",
    vatRegistrationType: "central",
    customsBondLicenseNo: "",
    economicActivityCode: "",
    taxCircle: "",
    taxZone: "",
  },
  registeredAddress: {
    addressLine1: "",
    addressLine2: "",
    area: "",
    city: "",
    district: "",
    division: "",
    postalCode: "",
    country: "Bangladesh",
  },
  businessAddress: {
    addressLine1: "",
    addressLine2: "",
    area: "",
    city: "",
    district: "",
    division: "",
    postalCode: "",
    country: "Bangladesh",
  },
  nbrJurisdiction: { commissionerate: "", division: "", circle: "" },
  authorizedOfficer: { name: "", designation: "", mobile: "", email: "" },
  bank: {
    bankName: "",
    branchName: "",
    accountName: "",
    accountNumber: "",
    routingNumber: "",
    swiftCode: "",
  },
};

const dateValue = (value?: string | Date | null) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";

const toFormValues = (value: CompanySettingsPayload) => ({
  company: {
    ...defaults.company,
    ...value.company,
    incorporationDate: dateValue(value.company?.incorporationDate),
    tradeLicenseExpiry: dateValue(value.company?.tradeLicenseExpiry),
  },
  tax: {
    ...defaults.tax,
    ...value.tax,
    vatRegistrationDate: dateValue(value.tax?.vatRegistrationDate),
  },
  registeredAddress: {
    ...defaults.registeredAddress,
    ...value.registeredAddress,
  },
  businessAddress: { ...defaults.businessAddress, ...value.businessAddress },
  nbrJurisdiction: { ...defaults.nbrJurisdiction, ...value.nbrJurisdiction },
  authorizedOfficer: {
    ...defaults.authorizedOfficer,
    ...value.authorizedOfficer,
  },
  bank: { ...defaults.bank, ...value.bank },
});

const InputField = ({
  label,
  name,
  register,
  required,
  type = "text",
  placeholder,
}: any) => (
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

const SectionCard = ({ icon: Icon, title, description, children }: any) => (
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

export default function CompanySettingsForm() {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission([settingsPermissions.company.update]);
  const queryClient = useQueryClient();
  const router = useRouter();
  const form = useForm<any>({
    disabled: !canEdit,
    resolver: zodResolver(companySettingsSchema) as any,
    defaultValues: defaults,
  });
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { dirtyFields, errors, isDirty },
  } = form;
  const registrationType = useWatch({
    control,
    name: "tax.vatRegistrationType",
  });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["company-settings"],
    queryFn: fetchCompanySettings,
  });

  useEffect(() => {
    if (data?.data)
      reset(toFormValues(data.data), {
        keepDirtyValues: true,
        keepFieldsRef: true,
      });
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: saveCompanySettings,
    onSuccess: async (response) => {
      await queryClient.cancelQueries({ queryKey: ["company-settings"] });
      reset(toFormValues(response.data), { keepFieldsRef: true });
      toast.success(response.message || "Settings saved successfully");
      queryClient.setQueryData(["company-settings"], response);
      void queryClient.invalidateQueries({ queryKey: ["tds-return-preview"] });
      router.refresh();
    },
    onError: (error: any) =>
      toast.error(error?.response?.data?.message || "Failed to save settings"),
  });

  if (isLoading)
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Loader2 className="text-primary size-7 animate-spin" />
      </div>
    );
  if (isError && !data)
    return (
      <Card>
        <CardContent className="text-destructive py-12 text-center">
          Company settings could not be loaded.
        </CardContent>
      </Card>
    );

  const firstError = Object.values(errors).length > 0;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        if (canEdit && !mutation.isPending) mutation.mutate(values);
      })}
      className="space-y-6 pb-12"
    >
      <div className="bg-card flex flex-col gap-4 rounded-xl border p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="bg-primary text-primary-foreground rounded-xl p-3">
            <Settings2 className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Company & NBR Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Central source of truth for legal identity, VAT registrations, NBR
              jurisdiction and authorized officers. Newly issued certificates
              use the latest saved details.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!isDirty && Object.keys(dirtyFields).length === 0 && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="size-4" /> All changes saved
            </span>
          )}
          {canEdit && (
            <Button type="submit" disabled={mutation.isPending}>
              <Save className="mr-2 size-4" />
              {mutation.isPending ? "Saving..." : "Save Settings"}
            </Button>
          )}
        </div>
      </div>

      {firstError && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm">
          Please review the required or invalid fields before saving.
        </div>
      )}

      <Tabs
        inert={mutation.isPending}
        defaultValue="identity"
        className="space-y-5"
      >
        <TabsList className="bg-card h-auto w-full justify-start overflow-x-auto rounded-lg border p-1">
          <TabsTrigger value="identity">Identity & VAT</TabsTrigger>
          <TabsTrigger value="addresses">Addresses & NBR</TabsTrigger>
          <TabsTrigger value="finance">Officer & Banking</TabsTrigger>
        </TabsList>

        <TabsContent
          value="identity"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={Building2}
            title="Legal entity"
            description="Business identity printed on statutory documents."
          >
            <InputField
              label="Legal company name"
              name="company.legalName"
              register={register}
              required
            />
            <InputField
              label="Trading name"
              name="company.tradingName"
              register={register}
            />
            <InputField
              label="Company name (Bangla)"
              name="company.nameBangla"
              register={register}
            />
            <InputField
              label="Organization type"
              name="company.organizationType"
              register={register}
              placeholder="Private Limited Company"
            />
            <InputField
              label="Nature of business"
              name="company.businessNature"
              register={register}
            />
            <InputField
              label="Incorporation number"
              name="company.incorporationNo"
              register={register}
            />
            <Controller
              name="company.incorporationDate"
              control={control}
              render={({ field, fieldState }) => (
                <DatePicker
                  id={field.name}
                  disabled={!canEdit}
                  label="Incorporation date"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            <InputField
              label="Trade license number"
              name="company.tradeLicenseNo"
              register={register}
            />
            <Controller
              name="company.tradeLicenseExpiry"
              control={control}
              render={({ field, fieldState }) => (
                <DatePicker
                  id={field.name}
                  disabled={!canEdit}
                  label="Trade license expiry"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            <InputField
              label="Business phone"
              name="company.phone"
              register={register}
            />
            <InputField
              label="Business email"
              name="company.email"
              register={register}
              type="email"
            />
            <InputField
              label="Website"
              name="company.website"
              register={register}
              placeholder="https://"
            />
          </SectionCard>
          <SectionCard
            icon={ReceiptText}
            title="Tax registrations"
            description="NBR identifiers and VAT registration profile."
          >
            <InputField label="BIN" name="tax.bin" register={register} />
            <InputField label="e-TIN" name="tax.tin" register={register} />
            <Controller
              name="tax.vatRegistrationDate"
              control={control}
              render={({ field, fieldState }) => (
                <DatePicker
                  id={field.name}
                  disabled={!canEdit}
                  label="VAT registration date"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            <div className="space-y-2">
              <Label>VAT registration type</Label>
              <Select
                disabled={!canEdit}
                value={registrationType}
                onValueChange={(v) =>
                  setValue("tax.vatRegistrationType", v, { shouldDirty: true })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="central">Central registration</SelectItem>
                  <SelectItem value="branch">Branch registration</SelectItem>
                  <SelectItem value="turnover">
                    Turnover tax enlistment
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField
              label="Customs bond license"
              name="tax.customsBondLicenseNo"
              register={register}
            />
            <InputField
              label="Economic activity code"
              name="tax.economicActivityCode"
              register={register}
            />
            <InputField
              label="Income tax circle"
              name="tax.taxCircle"
              register={register}
            />
            <InputField
              label="Income tax zone"
              name="tax.taxZone"
              register={register}
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="addresses"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          {(["registeredAddress", "businessAddress"] as const).map((key) => (
            <SectionCard
              key={key}
              icon={MapPin}
              title={
                key === "registeredAddress"
                  ? "Registered address"
                  : "Principal business address"
              }
              description={
                key === "registeredAddress"
                  ? "Official address used on Mushak certificates."
                  : "Operational correspondence address."
              }
            >
              <InputField
                label="Address line 1"
                name={`${key}.addressLine1`}
                register={register}
                required={key === "registeredAddress"}
              />
              <InputField
                label="Address line 2"
                name={`${key}.addressLine2`}
                register={register}
              />
              <InputField
                label="Area / Thana"
                name={`${key}.area`}
                register={register}
              />
              <InputField
                label="City"
                name={`${key}.city`}
                register={register}
              />
              <InputField
                label="District"
                name={`${key}.district`}
                register={register}
              />
              <InputField
                label="Division"
                name={`${key}.division`}
                register={register}
              />
              <InputField
                label="Postal code"
                name={`${key}.postalCode`}
                register={register}
              />
              <InputField
                label="Country"
                name={`${key}.country`}
                register={register}
                required
              />
            </SectionCard>
          ))}
          <SectionCard
            icon={Landmark}
            title="NBR jurisdiction"
            description="VAT office responsible for the registered entity."
          >
            <InputField
              label="Commissionerate"
              name="nbrJurisdiction.commissionerate"
              register={register}
            />
            <InputField
              label="VAT division"
              name="nbrJurisdiction.division"
              register={register}
            />
            <InputField
              label="VAT circle"
              name="nbrJurisdiction.circle"
              register={register}
            />
          </SectionCard>
        </TabsContent>

        <TabsContent
          value="finance"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          <SectionCard
            icon={UserRoundCheck}
            title="Authorized VAT officer"
            description="Signatory information printed on Mushak and tax documents."
          >
            <InputField
              label="Officer name"
              name="authorizedOfficer.name"
              register={register}
            />
            <InputField
              label="Designation"
              name="authorizedOfficer.designation"
              register={register}
            />
            <InputField
              label="Mobile"
              name="authorizedOfficer.mobile"
              register={register}
            />
            <InputField
              label="Email"
              name="authorizedOfficer.email"
              register={register}
              type="email"
            />
          </SectionCard>
          <SectionCard
            icon={Landmark}
            title="Primary bank account"
            description="Treasury, challan and payment-reference configuration."
          >
            <InputField
              label="Bank name"
              name="bank.bankName"
              register={register}
            />
            <InputField
              label="Branch"
              name="bank.branchName"
              register={register}
            />
            <InputField
              label="Account name"
              name="bank.accountName"
              register={register}
            />
            <InputField
              label="Account number"
              name="bank.accountNumber"
              register={register}
            />
            <InputField
              label="Routing number"
              name="bank.routingNumber"
              register={register}
            />
            <InputField
              label="SWIFT code"
              name="bank.swiftCode"
              register={register}
            />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </form>
  );
}
