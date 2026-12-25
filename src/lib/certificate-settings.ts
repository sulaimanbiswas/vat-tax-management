import { defaultDocumentOutput, paperMarginCss } from "@/lib/paper-sizes";
import type { DocumentSettingsPayload } from "@/modules/document-settings/document-settings.validation";

type Printing = Partial<DocumentSettingsPayload["printing"]>;
type Fiscal = Partial<DocumentSettingsPayload["fiscal"]>;

export function certificateLayout(settings?: Printing) {
  const { paper, margins } = defaultDocumentOutput(settings);
  return {
    paper,
    size: `${paper[0]}mm ${paper[1]}mm`,
    padding: settings?.marginMm === undefined ? undefined : paperMarginCss(margins),
  };
}

export function certificateFormat(settings?: Fiscal, fallbackLocale = "bn-BD") {
  const options = {
    minimumFractionDigits: settings?.decimalPlaces ?? 2,
    maximumFractionDigits: settings?.decimalPlaces ?? 2,
  };
  let amounts: Intl.NumberFormat;
  let dates: Intl.DateTimeFormat;
  try {
    amounts = new Intl.NumberFormat(
      settings?.locale || fallbackLocale,
      options,
    );
  } catch {
    amounts = new Intl.NumberFormat(fallbackLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  const dateOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  } as const;
  try {
    dates = new Intl.DateTimeFormat(settings?.locale || fallbackLocale, {
      ...dateOptions,
      timeZone: settings?.timezone || "Asia/Dhaka",
    });
  } catch {
    dates = new Intl.DateTimeFormat(fallbackLocale, {
      ...dateOptions,
      timeZone: "Asia/Dhaka",
    });
  }
  return {
    money: (value: unknown) => {
      const amount = Number(value ?? 0);
      return Number.isFinite(amount) ? amounts.format(amount) : "—";
    },
    date: (value?: string | Date) => {
      const parsed = value && new Date(value);
      return parsed && Number.isFinite(parsed.getTime())
        ? dates.format(parsed)
        : "—";
    },
    currency: settings?.currency || "BDT",
  };
}
