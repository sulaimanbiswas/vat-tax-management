const dhakaYearMonth = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
});

const formatFinancialYear = (startYear: number) =>
  `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;

export const getCurrentPsrFinancialYear = (date: Date = new Date()) => {
  const parts = dhakaYearMonth.formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);

  return formatFinancialYear(month >= 7 ? year : year - 1);
};

export const isPsrFinancialYear = (value: string) =>
  /^\d{4}-\d{2}$/.test(value) &&
  value === formatFinancialYear(Number(value.slice(0, 4)));
