
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

import { getUserLocation } from "../utils/location";
import { getLocationDetails } from "../services/locationService";

const LocationContext = createContext(null);

const STORAGE_KEY = "fasalvistaar_location";

export function LocationProvider({ children }) {
  const [userLocation, setUserLocation] = useState(() => {
    try {
      const savedLocation = localStorage.getItem(STORAGE_KEY);
      return savedLocation ? JSON.parse(savedLocation) : null;
    } catch {
      return null;
    }
  });

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [locationAttempted, setLocationAttempted] = useState(
    () => Boolean(localStorage.getItem(STORAGE_KEY))
  );

  // Save location whenever it changes
  useEffect(() => {
    if (userLocation) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(userLocation)
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [userLocation]);

  // Automatic location detection
  const detectLocation = useCallback(async () => {
    try {
      setLocationAttempted(true);
      setLocationLoading(true);
      setLocationError("");

      const coordinates = await getUserLocation();

      const address = await getLocationDetails(
        coordinates.latitude,
        coordinates.longitude
      );

      setUserLocation({
        ...coordinates,
        ...address,
        source: "automatic",
      });

      return address;
    } catch (error) {
      setLocationError(error.message);
      throw error;
    } finally {
      setLocationLoading(false);
    }
  }, []);

  // Manual location selection
  const setManualLocation = useCallback((location) => {
    setUserLocation({
      state: location.state,
      district: location.district,
      source: "manual",
    });

    setLocationAttempted(true);
    setLocationError("");
  }, []);

  // Clear saved location
  const clearLocation = useCallback(() => {
    setUserLocation(null);
    setLocationAttempted(false);
    setLocationError("");
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        locationLoading,
        locationError,
        locationAttempted,
        detectLocation,
        setManualLocation,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error(
      "useLocation must be used inside LocationProvider"
    );
  }

  return context;
}
