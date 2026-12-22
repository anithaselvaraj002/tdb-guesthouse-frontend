export function formatDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function isCheckInPassed(date: string, time: string): boolean {
  return new Date(`${date}T${time}:00`) <= new Date();
}
