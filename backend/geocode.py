"""Reverse geocoding: converts browser coordinates into a plain-text address.

Uses OpenStreetMap's Nominatim service (free, no API key). Nominatim asks for a
descriptive User-Agent and rate-limits to ~1 request/second, which is fine for
this alpha's traffic. Any failure returns None so the caller can fall back to the
raw coordinates.
"""

import httpx

_NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"
_USER_AGENT = "BodyAndSoulLab/1.0 (outdoor activity recommender)"


def _compose_address(addr: dict) -> str:
    """Build a 'street number, zipcode city, country' string from Nominatim parts."""
    road = addr.get("road") or addr.get("pedestrian") or addr.get("footway") or ""
    house = addr.get("house_number") or ""
    street = f"{road} {house}".strip()

    postcode = addr.get("postcode") or ""
    city = (
        addr.get("city")
        or addr.get("town")
        or addr.get("village")
        or addr.get("municipality")
        or addr.get("county")
        or ""
    )
    locality = f"{postcode} {city}".strip()
    country = addr.get("country") or ""

    parts = [p for p in (street, locality, country) if p]
    return ", ".join(parts)


async def reverse_geocode(latitude: float, longitude: float) -> str | None:
    """Return a plain-text address for the coordinates, or None on failure."""
    params = {
        "lat": f"{latitude}",
        "lon": f"{longitude}",
        "format": "jsonv2",
        "addressdetails": "1",
        "zoom": "18",
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(
                _NOMINATIM_URL,
                params=params,
                headers={"User-Agent": _USER_AGENT, "Accept-Language": "en"},
            )
            resp.raise_for_status()
            data = resp.json()
    except Exception:
        return None

    addr = data.get("address") if isinstance(data, dict) else None
    if isinstance(addr, dict):
        composed = _compose_address(addr)
        if composed:
            return composed
    # Fall back to Nominatim's own display name if structured parts are missing.
    display = data.get("display_name") if isinstance(data, dict) else None
    return display or None
