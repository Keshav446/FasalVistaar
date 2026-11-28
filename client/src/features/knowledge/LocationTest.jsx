
import { useState } from "react";
import { getUserLocation } from "../../utils/location";
import { getLocationDetails } from "../../services/locationService";

function LocationTest() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const detectLocation = async () => {
    try {
      setLoading(true);
      setError("");
      setLocation(null);

      // Step 1: Get GPS coordinates
      const coordinates = await getUserLocation();

      // Step 2: Convert coordinates into address
      const address = await getLocationDetails(
        coordinates.latitude,
        coordinates.longitude
      );

      setLocation({
        ...coordinates,
        ...address,
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>FasalVistaar Location Detection</h2>

      <button onClick={detectLocation} disabled={loading}>
        {loading ? "Detecting Location..." : "Detect My Location"}
      </button>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {location && (
        <div style={{ marginTop: "20px" }}>
          <h3>Your Location Details</h3>

          <p><strong>State:</strong> {location.state}</p>
          <p><strong>District:</strong> {location.district}</p>
          <p><strong>City:</strong> {location.city || "Not available"}</p>
          <p><strong>Country:</strong> {location.country}</p>

          <hr />

          <p><strong>Latitude:</strong> {location.latitude}</p>
          <p><strong>Longitude:</strong> {location.longitude}</p>
          <p><strong>Accuracy:</strong> {location.accuracy} metres</p>
        </div>
      )}
    </div>
  );
}

export default LocationTest;
