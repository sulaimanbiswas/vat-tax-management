import assert from "node:assert/strict";
import test from "node:test";
import { supplierDefaultSelectFields } from "../src/modules/supplier/supplier.constants.ts";
import {
  createSupplierZodSchema,
  updateSupplierZodSchema,
} from "../src/modules/supplier/supplier.validation.ts";

test("supplier responses include every editable field so reopening cannot reset saved data", () => {
  const missingFields = Object.keys(createSupplierZodSchema.shape).filter(
    (field) => !supplierDefaultSelectFields.includes(field),
  );

  assert.deepEqual(missingFields, []);
});

test("Legal & Finance values survive validation and response selection", () => {
  for (const values of [
    {
      binNumber: "0012345678901",
      tinNumber: "001234567890",
      tradeLicenseNo: "TR-2026-001",
      paymentTerms: "Net 30",
      currency: "USD",
      creditLimit: 25000.5,
      defaultVatRate: 7.5,
      defaultTaxRate: 2.5,
    },
    {
      binNumber: "",
      tinNumber: "",
      tradeLicenseNo: "",
      paymentTerms: "",
      currency: "BDT",
      creditLimit: 0,
      defaultVatRate: 0,
      defaultTaxRate: 0,
    },
  ]) {
    const validated = updateSupplierZodSchema.parse(values);
    // Model the inclusive projection used by the read and update services.
    const response = Object.fromEntries(
      Object.entries(validated).filter(([field]) =>
        supplierDefaultSelectFields.includes(field),
      ),
    );
    assert.deepEqual(response, values);
  }
});
