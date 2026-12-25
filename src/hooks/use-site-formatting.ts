"use client";

import { format } from "date-fns";
import { bn, enGB } from "date-fns/locale";
import { TZDate } from "react-day-picker";
import { useSiteSettings } from "@/context/site-settings-context";

export function useSiteFormatting() {
  const {
    settings: { localization },
  } = useSiteSettings();
  const locale = localization.defaultLanguage === "bn" ? "bn-BD" : "en-BD";
  const dateLocale = localization.defaultLanguage === "bn" ? bn : enGB;
  const formatDate = (value: string | Date, withTime = false) => {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "—";
    try {
      return format(
        new TZDate(date, localization.timezone),
        withTime ? `${localization.dateFormat} p` : localization.dateFormat,
        { locale: dateLocale },
      );
    } catch {
      return format(date, withTime ? "dd MMM yyyy p" : "dd MMM yyyy", {
        locale: dateLocale,
      });
    }
  };
  const formatMoney = (value: number, compact = false) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: /^[A-Z]{3}$/.test(localization.currency)
        ? localization.currency
        : "BDT",
      ...(compact ? { notation: "compact", maximumFractionDigits: 1 } : {}),
    }).format(value || 0);

  return { formatDate, formatMoney };
}
