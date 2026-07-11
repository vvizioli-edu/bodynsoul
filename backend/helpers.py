"""Normalization and Google Maps URL helpers for the activity agent."""

from urllib.parse import quote_plus

# Maps a raw mobility label to a Google Maps travelmode value.
_TRAVEL_MODE = {
    "walking": "walking",
    "car": "driving",
    "public transport": "transit",
    "bicycle": "bicycling",
    "bike": "bicycling",
    "run": "walking",
}


def normalize_activity(raw: str) -> str:
    return (raw or "").strip().lower()


def normalize_time(raw: str) -> str:
    return (raw or "").strip().lower()


def normalize_mobility(raw: str) -> str:
    return (raw or "").strip().lower()


def travel_mode_for(mobility_option: str) -> str:
    return _TRAVEL_MODE.get(normalize_mobility(mobility_option), "walking")


def build_maps_url(origin: str, destination: str, travel_mode: str) -> str:
    """Fallback builder for a Google Maps directions URL."""
    return (
        "https://www.google.com/maps/dir/?api=1"
        f"&origin={quote_plus(origin)}"
        f"&destination={quote_plus(destination)}"
        f"&travelmode={quote_plus(travel_mode)}"
    )


def first_name_from(full_name: str) -> str:
    parts = (full_name or "").strip().split()
    return parts[0] if parts else ""
