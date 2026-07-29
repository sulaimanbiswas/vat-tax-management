"use client";

import { Button } from "@/components/ui/button";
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
import { createPatientZodSchema } from "@/modules/patient/patient.validation";
import { createPatient } from "@/services/patient.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, Loader, Mail, Phone, Users, X } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const PatientsCreateForm = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const form = useForm<z.infer<typeof createPatientZodSchema>>({
    resolver: zodResolver(createPatientZodSchema),
    mode: "all",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      age: undefined,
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

  const { mutate: submitPatient, isPending } = useMutation({
    mutationFn: createPatient,
    onSuccess: (data) => {
      toast.success(data?.message || "Patient created successfully", {
        description: "Patient has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["patients"] });

      router.push("/patients");
      form.reset();
    },

    onError: (error: any) => {
      toast.error(error?.message || "Failed to create patient", {
        description: "An error occurred while creating the patient.",
      });
    },
  });

  const onSubmit = async (payload: z.infer<typeof createPatientZodSchema>) => {
    submitPatient(payload);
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
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="email"
                  placeholder="Enter email"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Mail />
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
                    <SelectValue
                      placeholder="Select Gender"
                    />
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
                  <SelectValue
                    placeholder="Select Marital Status"
                  />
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
        <Field className="col-span-full">
          <FieldLabel className="text-lg font-semibold">
            Security Information
          </FieldLabel>
        </Field>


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

export default PatientsCreateForm;
