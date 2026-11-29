
export const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    // Check browser support
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }

    // Fetch user's current location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        resolve(locationData);
      },

      (error) => {
        let message = "Unable to fetch your location.";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = "Location permission was denied.";
            break;

          case error.POSITION_UNAVAILABLE:
            message = "Location information is unavailable.";
            break;

          case error.TIMEOUT:
            message = "Location request timed out.";
            break;

          default:
            message = "An unknown location error occurred.";
        }

        reject(new Error(message));
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  });
};
