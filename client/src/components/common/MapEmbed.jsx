// Google Map for a shop. Shows the place like in Google Maps (pin + name/address), never raw numbers.
// Pass the address text as `query`; `lat`/`lng` are only used as a fallback and for the directions link.
export default function MapEmbed({ query, lat, lng, title = "Shop location", height = 260 }) {
  const hasPos = lat != null && lng != null;
  const q = (query && query.trim()) || (hasPos ? `${lat},${lng}` : "");
  if (!q) return null;

  const src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
  const open = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hasPos ? `${lat},${lng}` : q)}`;

  return (
    <div className="map-box">
      <iframe title={title} src={src} height={height} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      <div className="map-links">
        <a href={open} target="_blank" rel="noreferrer">Open in Google Maps</a>
        <a href={directions} target="_blank" rel="noreferrer">Get directions</a>
      </div>
    </div>
  );
}