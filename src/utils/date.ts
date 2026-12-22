import type { Language } from "./i18n";

const INDIA_TIME_ZONE = "Asia/Kolkata";
const INDIA_UTC_OFFSET_MINUTES = 330;

function istDateTime(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(
    Date.UTC(year, month - 1, day, hour, minute) -
      INDIA_UTC_OFFSET_MINUTES * 60_000,
  );
}

export function getTodayInIndia(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((value) => value.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function formatDate(value: string, language: Language = "en"): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(language === "ml" ? "ml-IN" : "en-IN", {
    timeZone: INDIA_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export function formatTimeInIndia(
  date: string,
  time: string,
  language: Language = "en",
): string {
  const formatted = new Intl.DateTimeFormat(
    language === "ml" ? "ml-IN" : "en-IN",
    {
      timeZone: INDIA_TIME_ZONE,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    },
  ).format(istDateTime(date, time));
  return `${formatted} IST`;
}

export function isCheckInPassed(
  date: string,
  time: string,
  now = new Date(),
): boolean {
  return istDateTime(date, time).getTime() <= now.getTime();
}
