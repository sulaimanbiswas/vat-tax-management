import { format } from "date-fns";
import z from "zod";

export const timeZoneName = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: value });
      return true;
    } catch {
      return false;
    }
  }, "Enter a valid time zone, such as Asia/Dhaka");

export const localeCode = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    try {
      return Intl.NumberFormat.supportedLocalesOf(value).length > 0;
    } catch {
      return false;
    }
  }, "Enter a supported locale, such as bn-BD");

export const currencyCode = z
  .string()
  .trim()
  .toUpperCase()
  .refine(
    (value) => Intl.supportedValuesOf("currency").includes(value),
    "Enter a valid currency code, such as BDT",
  );

export const dateFormatPattern = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((value) => {
    try {
      format(new Date(), value);
      return true;
    } catch {
      return false;
    }
  }, "Enter a valid date format, such as dd MMM yyyy");
