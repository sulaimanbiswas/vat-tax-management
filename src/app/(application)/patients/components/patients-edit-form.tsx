"use client";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxValue,
} from "@/components/ui/combobox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { IEditPatientPayload } from "@/modules/patient/patient.interface";
import { updatePatientFormSchema } from "@/modules/patient/patient.validation";
import {
  fetchPatientById,
  updatePatient as updatePatientService,
} from "@/services/patient.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookText,
  BriefcaseBusiness,
  CalendarDays,
  Captions,
  Loader,
  Phone,
  User,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const PatientsEditForm = ({ patientId }: { patientId: string }) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [pastIllness, setPassIllness] = useState("");
  const [familyHistory, setFamilyHistory] = useState("");
  const [allergies, setAllergies] = useState("");
  const [addictions, setAddictions] = useState("");

  const { data: patient, isLoading } = useQuery({
    queryKey: ["patientById", patientId],
    queryFn: () => fetchPatientById(patientId),
  });

  const form = useForm<z.infer<typeof updatePatientFormSchema>>({
    resolver: zodResolver(updatePatientFormSchema),
    mode: "all",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      age: "",
      gender: "male",
      bloodGroup: undefined,
      maritalStatus: undefined,
      occupation: "",
      address: "",
      emergencyContact: {
        name: "",
        relationship: "",
        phone: "",
      },
      pastIllnesses: [],
      familyHistory: [],
      allergies: [],
      addictions: [],
      miasm: undefined,
      thermalState: undefined,
      temperament: undefined,
      constitution: "",
      diathesis: "",
    },
  });

  useEffect(() => {
    const patientData = patient?.data;

    if (patientData) {
      form.reset({
        name: patientData.name,
        phone: patientData.phone,
        email: patientData.email || "",
        age: patientData.age?.toString() || "",
        gender: patientData.gender,
        bloodGroup: patientData.bloodGroup,
        maritalStatus: patientData.maritalStatus,
        occupation: patientData.occupation || "",
        address: patientData.address || "",
        emergencyContact: {
          name: patientData.emergencyContact?.name || "",
          relationship: patientData.emergencyContact?.relationship || "",
          phone: patientData.emergencyContact?.phone || "",
        },
        pastIllnesses: patientData.pastIllnesses || [],
        familyHistory: patientData.familyHistory || [],
        allergies: patientData.allergies || [],
        addictions: patientData.addictions || [],
        miasm: patientData.miasm || undefined,
        thermalState: patientData.thermalState || undefined,
        temperament: patientData.temperament || undefined,
        constitution: patientData.constitution || "",
        diathesis: patientData.diathesis || "",
      });
    }
  }, [patient, form]);

  const { mutate: updatePatient, isPending } = useMutation({
    mutationFn: (payload: IEditPatientPayload) =>
      updatePatientService(patientId, payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Patient updated successfully", {
        description: "Patient has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["patients"] });

      router.push("/patients");
      form.reset();
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update patient",
        {
          description: "An error occurred while updating the patient.",
        },
      );
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-40 w-full items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-lg font-medium text-primary">
          Loading patient data...
        </span>
      </div>
    );
  }
  const onSubmit = async (data: z.infer<typeof updatePatientFormSchema>) => {
    const payload = {
      name: data.name,
      age: data.age && data.age.trim() !== "" ? Number(data.age) : undefined,
      gender: data.gender,
      bloodGroup: data.bloodGroup === "" ? undefined : data.bloodGroup,
      maritalStatus: data.maritalStatus,
      occupation: data.occupation,
      phone: data.phone,
      email: data.email === "" ? undefined : data.email,
      address: data.address,
      emergencyContact: {
        name: data.emergencyContact?.name || "",
        relationship: data.emergencyContact?.relationship || "",
        phone: data.emergencyContact?.phone || "",
      },
      pastIllnesses: data.pastIllnesses || [],
      familyHistory: data.familyHistory || [],
      allergies: data.allergies || [],
      addictions: data.addictions || [],
      miasm: data.miasm || undefined,
      thermalState: data.thermalState || undefined,
      temperament: data.temperament || undefined,
      constitution: data.constitution || "",
      diathesis: data.diathesis || "",
    };

    updatePatient(payload);
  };

  return (
    <form id="patients-create-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field className="col-span-full">
          <FieldLabel className="text-lg font-semibold">
            Personal Information
          </FieldLabel>
        </Field>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="name"
                  placeholder="Enter name"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Users />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="phone">Phone</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="phone"
                  placeholder="Enter phone number"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Phone />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="age"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="age">Age</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="age"
                  placeholder="Enter age"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <CalendarDays />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Field className="col-span-full sm:col-span-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="gender"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="gender">Gender</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    id="gender"
                    className={
                      fieldState.invalid
                        ? "border-destructive focus:ring-destructive"
                        : ""
                    }
                  >
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={"male"}>Male</SelectItem>
                      <SelectItem value={"female"}>Female</SelectItem>
                      <SelectItem value={"other"}>Other</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            name="bloodGroup"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bloodGroup">Blood Group</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    id="bloodGroup"
                    className={
                      fieldState.invalid
                        ? "border-destructive focus:ring-destructive"
                        : ""
                    }
                  >
                    <SelectValue placeholder="Select Blood Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={"A+"}>A+</SelectItem>
                      <SelectItem value={"A-"}>A-</SelectItem>
                      <SelectItem value={"B+"}>B+</SelectItem>
                      <SelectItem value={"B-"}>B-</SelectItem>
                      <SelectItem value={"AB+"}>AB+</SelectItem>
                      <SelectItem value={"AB-"}>AB-</SelectItem>
                      <SelectItem value={"O+"}>O+</SelectItem>
                      <SelectItem value={"O-"}>O-</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.error?.message && (
                  <p className="text-sm text-destructive">
                    {fieldState.error.message}
                  </p>
                )}
              </Field>
            )}
          />
        </Field>

        <Controller
          name="maritalStatus"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="maritalStatus">Marital Status</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  id="maritalStatus"
                  className={
                    fieldState.invalid
                      ? "border-destructive focus:ring-destructive"
                      : ""
                  }
                >
                  <SelectValue placeholder="Select Marital Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={"single"}>Single</SelectItem>
                    <SelectItem value={"married"}>Married</SelectItem>
                    <SelectItem value={"divorced"}>Divorced</SelectItem>
                    <SelectItem value={"widowed"}>Widowed</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          name="occupation"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="occupation">Occupation</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="occupation"
                  placeholder="Enter occupation"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <BriefcaseBusiness />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Field className="col-span-full">
          <Controller
            name="address"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address">Address</FieldLabel>
                <Textarea
                  {...field}
                  id="address"
                  placeholder="Enter address"
                  className="focus-visible:ring-primary h-auto max-h-24 min-h-20 resize-none focus-visible:ring-1"
                />
              </Field>
            )}
          />
        </Field>
        <Separator className="col-span-full my-3" />
        <Field className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field className="col-span-full">
            <FieldLabel className="text-lg font-semibold">
              Emergency Contact
            </FieldLabel>
          </Field>
          <Controller
            name="emergencyContact.name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="emergencyContact.name">Name</FieldLabel>
                <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                  <InputGroupInput
                    id="emergencyContact.name"
                    placeholder="Enter name"
                    {...field}
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon>
                    <User />
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            )}
          />

          <Controller
            name="emergencyContact.phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="emergencyContact.phone">Phone</FieldLabel>
                <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                  <InputGroupInput
                    id="emergencyContact.phone"
                    placeholder="Enter phone"
                    {...field}
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon>
                    <Phone />
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            )}
          />
          <Controller
            name="emergencyContact.relationship"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="emergencyContact.relationship">
                  Relationship
                </FieldLabel>
                <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                  <InputGroupInput
                    id="emergencyContact.relationship"
                    placeholder="Enter relationship"
                    {...field}
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon>
                    <User />
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            )}
          />
        </Field>

        <Separator className="col-span-full my-3" />
        <Field className="col-span-full">
          <FieldLabel className="text-lg font-semibold">
            Medical Information
          </FieldLabel>
        </Field>

        <Controller
          name="pastIllnesses"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="">
              <FieldLabel htmlFor="pastIllnesses">Past Illnesses</FieldLabel>
              <Combobox
                multiple
                value={field.value || []}
                onValueChange={field.onChange}
              >
                <ComboboxChips className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 w-full">
                  <ComboboxValue>
                    {(values) => (
                      <React.Fragment>
                        {values?.map((value: string) => (
                          <ComboboxChip key={value}>{value}</ComboboxChip>
                        ))}

                        <ComboboxChipsInput
                          id="pastIllnesses"
                          placeholder="Type an illness and press Enter..."
                          value={pastIllness}
                          onChange={(e) => setPassIllness(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const newValue = pastIllness.trim();
                              if (
                                newValue &&
                                !field.value?.includes(newValue)
                              ) {
                                field.onChange([
                                  ...(field.value || []),
                                  newValue,
                                ]);
                              }
                              setPassIllness("");
                            }
                          }}
                        />
                      </React.Fragment>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
              </Combobox>
            </Field>
          )}
        />

        <Controller
          name="familyHistory"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="">
              <FieldLabel htmlFor="familyHistory">Family History</FieldLabel>
              <Combobox
                multiple
                value={field.value || []}
                onValueChange={field.onChange}
              >
                <ComboboxChips className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 w-full">
                  <ComboboxValue>
                    {(values) => (
                      <React.Fragment>
                        {values?.map((value: string) => (
                          <ComboboxChip key={value}>{value}</ComboboxChip>
                        ))}

                        <ComboboxChipsInput
                          id="familyHistory"
                          placeholder="Type a family history and press Enter..."
                          value={familyHistory}
                          onChange={(e) => setFamilyHistory(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const newValue = familyHistory.trim();
                              if (
                                newValue &&
                                !field.value?.includes(newValue)
                              ) {
                                field.onChange([
                                  ...(field.value || []),
                                  newValue,
                                ]);
                              }
                              setFamilyHistory("");
                            }
                          }}
                        />
                      </React.Fragment>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
              </Combobox>
            </Field>
          )}
        />

        <Controller
          name="allergies"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="">
              <FieldLabel htmlFor="allergies">Allergies</FieldLabel>
              <Combobox
                multiple
                value={field.value || []}
                onValueChange={field.onChange}
              >
                <ComboboxChips className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 w-full">
                  <ComboboxValue>
                    {(values) => (
                      <React.Fragment>
                        {values?.map((value: string) => (
                          <ComboboxChip key={value}>{value}</ComboboxChip>
                        ))}

                        <ComboboxChipsInput
                          id="allergies"
                          placeholder="Type an allergy and press Enter..."
                          value={allergies}
                          onChange={(e) => setAllergies(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const newValue = allergies.trim();
                              if (
                                newValue &&
                                !field.value?.includes(newValue)
                              ) {
                                field.onChange([
                                  ...(field.value || []),
                                  newValue,
                                ]);
                              }
                              setAllergies("");
                            }
                          }}
                        />
                      </React.Fragment>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
              </Combobox>
            </Field>
          )}
        />

        <Controller
          name="addictions"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="">
              <FieldLabel htmlFor="addictions">Addictions</FieldLabel>
              <Combobox
                multiple
                value={field.value || []}
                onValueChange={field.onChange}
              >
                <ComboboxChips className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 w-full">
                  <ComboboxValue>
                    {(values) => (
                      <React.Fragment>
                        {values?.map((value: string) => (
                          <ComboboxChip key={value}>{value}</ComboboxChip>
                        ))}

                        <ComboboxChipsInput
                          id="addictions"
                          placeholder="Type an addiction and press Enter..."
                          value={addictions}
                          onChange={(e) => setAddictions(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const newValue = addictions.trim();
                              if (
                                newValue &&
                                !field.value?.includes(newValue)
                              ) {
                                field.onChange([
                                  ...(field.value || []),
                                  newValue,
                                ]);
                              }
                              setAddictions("");
                            }
                          }}
                        />
                      </React.Fragment>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
              </Combobox>
            </Field>
          )}
        />

        <Separator className="col-span-full my-3" />
        <Field className="col-span-full">
          <FieldLabel className="text-lg font-semibold">
            Homeopathic Information
          </FieldLabel>
        </Field>

        <Controller
          name="miasm"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="miasm">Miasm</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  id="miasm"
                  className={
                    fieldState.invalid
                      ? "border-destructive focus:ring-destructive"
                      : ""
                  }
                >
                  <SelectValue placeholder="Select Miasm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={"Psora"}>Psora</SelectItem>
                    <SelectItem value={"Sycosis"}>Sycosis</SelectItem>
                    <SelectItem value={"Syphilis"}>Syphilis</SelectItem>
                    <SelectItem value={"Tubercular"}>Tubercular</SelectItem>
                    <SelectItem value={"Mixed"}>Mixed</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          name="thermalState"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="thermalState">Thermal State</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  id="thermalState"
                  className={
                    fieldState.invalid
                      ? "border-destructive focus:ring-destructive"
                      : ""
                  }
                >
                  <SelectValue placeholder="Select Thermal State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={"Chilly"}>Chilly</SelectItem>
                    <SelectItem value={"Hot"}>Hot</SelectItem>
                    <SelectItem value={"Ambithermal"}>Ambithermal</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          name="temperament"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="temperament">Temperament</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  id="temperament"
                  className={
                    fieldState.invalid
                      ? "border-destructive focus:ring-destructive"
                      : ""
                  }
                >
                  <SelectValue placeholder="Select Temperament" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={"Nervous"}>Nervous</SelectItem>
                    <SelectItem value={"Bilious"}>Bilious</SelectItem>
                    <SelectItem value={"Sanguine"}>Sanguine</SelectItem>
                    <SelectItem value={"Phlegmatic"}>Phlegmatic</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          name="constitution"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="constitution">Constitution</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="constitution"
                  placeholder="Enter constitution"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <BookText />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="diathesis"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="diathesis">Diathesis</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="diathesis"
                  placeholder="Enter diathesis"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Captions />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Separator className="col-span-full my-3" />
        <Field className="col-span-full flex w-full flex-col justify-start gap-2 sm:flex-row">
          <Button type="submit" className="w-full md:w-auto">
            {isPending ? (
              <>
                <Loader className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Users className="h-4 w-4" />
                Create Patient
              </>
            )}
          </Button>
          <Button
            type="button"
            className="w-full md:w-auto"
            variant="outline"
            onClick={() => {
              form.reset();
              router.push("/patients");
            }}
          >
            <X /> Cancel
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
};

export default PatientsEditForm;
