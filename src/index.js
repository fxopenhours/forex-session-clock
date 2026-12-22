/** Dependency-free forex session clock. Uses IANA timezones, so DST is automatic. */

export const SESSIONS = [
  { id: "sydney", name: "Sydney", timeZone: "Australia/Sydney", open: "07:00", close: "16:00" },
  { id: "tokyo", name: "Tokyo", timeZone: "Asia/Tokyo", open: "09:00", close: "18:00" },
  { id: "london", name: "London", timeZone: "Europe/London", open: "08:00", close: "17:00" },
  { id: "newyork", name: "New York", timeZone: "America/New_York", open: "08:00", close: "17:00" },
];

function zonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    weekday: map.weekday,
    minutes: Number(map.hour) * 60 + Number(map.minute),
  };
}

function parseHm(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function isMarketWeekOpen(date = new Date()) {
  const ny = zonedParts(date, "America/New_York");
  if (ny.weekday === "Sat") return false;
  if (ny.weekday === "Sun" && ny.minutes < 17 * 60) return false;
  if (ny.weekday === "Fri" && ny.minutes >= 17 * 60) return false;
  return true;
}

export function isSessionOpen(session, date = new Date()) {
  if (!isMarketWeekOpen(date)) return false;
  const local = zonedParts(date, session.timeZone);
  if (local.weekday === "Sat" || local.weekday === "Sun") return false;
  return local.minutes >= parseHm(session.open) && local.minutes < parseHm(session.close);
}

export function getMarketStatus(date = new Date()) {
  const weekOpen = isMarketWeekOpen(date);
  const sessions = SESSIONS.map((session) => ({
    ...session,
    openNow: weekOpen && isSessionOpen(session, date),
  }));
  const active = sessions.filter((session) => session.openNow).map((session) => session.id);
  const londonNyOverlap = active.includes("london") && active.includes("newyork");
  return {
    at: date.toISOString(),
    weekOpen,
    sessions,
    active,
    londonNyOverlap,
    source: "https://fxopenhours.com/",
  };
}
