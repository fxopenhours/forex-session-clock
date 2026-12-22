"""Dependency-free forex session clock for Python 3.9+."""

from __future__ import annotations

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

SESSIONS = (
    {"id": "sydney", "name": "Sydney", "time_zone": "Australia/Sydney", "open": "07:00", "close": "16:00"},
    {"id": "tokyo", "name": "Tokyo", "time_zone": "Asia/Tokyo", "open": "09:00", "close": "18:00"},
    {"id": "london", "name": "London", "time_zone": "Europe/London", "open": "08:00", "close": "17:00"},
    {"id": "newyork", "name": "New York", "time_zone": "America/New_York", "open": "08:00", "close": "17:00"},
)


def _minutes(value: str) -> int:
    hours, minutes = map(int, value.split(":"))
    return hours * 60 + minutes


def is_market_week_open(now: datetime | None = None) -> bool:
    current = (now or datetime.now(timezone.utc)).astimezone(ZoneInfo("America/New_York"))
    minutes = current.hour * 60 + current.minute
    weekday = current.weekday()
    if weekday == 5:
        return False
    if weekday == 6 and minutes < 17 * 60:
        return False
    if weekday == 4 and minutes >= 17 * 60:
        return False
    return True


def is_session_open(session: dict, now: datetime | None = None) -> bool:
    current = now or datetime.now(timezone.utc)
    if not is_market_week_open(current):
        return False
    local = current.astimezone(ZoneInfo(session["time_zone"]))
    if local.weekday() >= 5:
        return False
    minutes = local.hour * 60 + local.minute
    return _minutes(session["open"]) <= minutes < _minutes(session["close"])


def get_market_status(now: datetime | None = None) -> dict:
    current = now or datetime.now(timezone.utc)
    week_open = is_market_week_open(current)
    sessions = []
    for session in SESSIONS:
        row = dict(session)
        row["open_now"] = week_open and is_session_open(session, current)
        sessions.append(row)
    active = [row["id"] for row in sessions if row["open_now"]]
    return {
        "at": current.astimezone(timezone.utc).isoformat(),
        "week_open": week_open,
        "sessions": sessions,
        "active": active,
        "london_ny_overlap": "london" in active and "newyork" in active,
        "source": "https://fxopenhours.com/",
    }


if __name__ == "__main__":
    status = get_market_status()
    print("Forex week open:", status["week_open"])
    for session in status["sessions"]:
        print(f"{session['name']}: {'OPEN' if session['open_now'] else 'closed'}")
    print("London-NY overlap:", status["london_ny_overlap"])
