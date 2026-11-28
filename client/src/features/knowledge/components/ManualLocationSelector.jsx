import { useEffect, useState } from "react";
import { useLocation } from "../../../context/LocationContext";
import "./ManualLocationSelector.css";
function ManualLocationSelector() {
  const {
    userLocation,
    setManualLocation,
    detectLocation,
    locationLoading,
    locationError,
  } = useLocation();

  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(
    userLocation?.source === "manual" ? userLocation.state : "",
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL;

        const response = await fetch(`${API_URL}/api/regions/states`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to fetch states");
        }

        setStates(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStates();
  }, []);

  const handleSave = () => {
    if (!selectedState) return;

    const selectedRegion = states.find(
      (region) => region.state === selectedState,
    );

    if (!selectedRegion) return;

    setManualLocation({
      state: selectedRegion.state,
      stateCode: selectedRegion.stateCode,
      type: selectedRegion.type,
    });
    onLocationSaved?.();
  };
  const handleCurrentLocation = async () => {
    try {
      await detectLocation();
      onLocationSaved?.();
    } catch (error) {
      console.error("Location detection failed:", error.message);
    }
  };

  if (loading) {
    return <p>Loading states...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="manual-location-selector">
      <h3>Select Your Region</h3>

      <p>Couldn't detect your location? Select your state manually.</p>
      <button
        type="button"
        className="current-location-btn"
        onClick={handleCurrentLocation}
        disabled={locationLoading}
      >
        {locationLoading
          ? "Detecting Your Location..."
          : "📍 Use My Current Location"}
      </button>

      {locationError && <p className="location-error">{locationError}</p>}

      <div className="location-divider">
        <span>OR SELECT MANUALLY</span>
      </div>

      <select
        value={selectedState}
        onChange={(e) => setSelectedState(e.target.value)}
      >
        <option value="">Choose your state / UT</option>

        {states.map((region) => (
          <option key={region.stateCode} value={region.state}>
            {region.state}
          </option>
        ))}
      </select>

      <button type="button" onClick={handleSave} disabled={!selectedState}>
        Save My Location
      </button>
    </div>
  );
}

export default ManualLocationSelector;
