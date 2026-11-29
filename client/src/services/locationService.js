
const API_URL = import.meta.env.VITE_API_URL;

// Fetch location details from backend
export const getLocationDetails = async (latitude, longitude) => {
  const response = await fetch(
    `${API_URL}/api/location/reverse?latitude=${latitude}&longitude=${longitude}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to identify location");
  }

  return result.data;
};
