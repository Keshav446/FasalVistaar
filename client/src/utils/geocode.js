// Free address lookup (OpenStreetMap Nominatim). Used only to turn an address into a map position and back,
// so sellers never have to type latitude / longitude. Light, occasional use only (one request per click).
const BASE = "https://nominatim.openstreetmap.org";

async function get(path) {
  const res = await fetch(`${BASE}${path}&accept-language=en`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Address search is not available right now. Please try again in a moment.");
  return res.json();
}

// "Chomu, Jaipur" -> { lat, lng, label } or null if nothing was found
export async function findAddress(text) {
  const [hit] = await get(`/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(text)}`);
  return hit ? { lat: Number(hit.lat), lng: Number(hit.lon), label: hit.display_name } : null;
}

// position -> { label: full address, area: short "Village, District" }
export async function addressFromCoords(lat, lng) {
  const r = await get(`/reverse?format=jsonv2&zoom=17&addressdetails=1&lat=${lat}&lon=${lng}`);
  if (!r?.display_name) throw new Error("No address found for this position");
  const a = r.address || {};
  const local = a.suburb || a.village || a.hamlet || a.town || a.city_district;
  const district = a.city || a.town || a.county || a.state_district;
  const area = [...new Set([local, district].filter(Boolean))].join(", ");
  return { label: r.display_name, area };
}