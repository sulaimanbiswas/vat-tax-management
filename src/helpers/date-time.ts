import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import { format } from "date-fns";
import { TZDate } from "react-day-picker";

export const createDateInTimezone = (
  date: Date | string,
  endOfDay: boolean = false,
  timezone = ENV.TIMEZONE,
): Date => {
  const dateString =
    typeof date === "string" ? date : format(date, "yyyy-MM-dd");

  const [year, month, day] = dateString.split("-").map(Number);

  if (
    !year ||
    !month ||
    !day ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new ApiError(400, "Invalid date format. Expected 'YYYY-MM-DD'.");
  }

  return new TZDate(
    year,
    month - 1,
    day,
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 999 : 0,
    timezone,
  );
};
