
const reverseGeocode = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    // Validate coordinates
    const lat = Number(latitude);
    const lon = Number(longitude);

    if (
      latitude === undefined ||
      longitude === undefined ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required.",
      });
    }

    // Reverse geocoding API
    const url = new URL(
      "https://nominatim.openstreetmap.org/reverse"
    );

    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", lat);
    url.searchParams.set("lon", lon);
    url.searchParams.set("zoom", "10");
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url, {
      headers: {
        "User-Agent": `FasalVistaar/1.0 (${process.env.GEOCODING_CONTACT_EMAIL})`,
      },
    });

    if (!response.ok) {
      throw new Error("Location service is currently unavailable.");
    }

    const result = await response.json();
    const address = result.address || {};

    // Extract location details
    const district =
      address.state_district ||
      address.district ||
      address.county ||
      address.city_district ||
      address.city ||
      address.town ||
      address.village ||
      "";

    const locationData = {
      state: address.state || "",
      district,
      city:
        address.city ||
        address.town ||
        address.village ||
        "",
      country: address.country || "",
      postcode: address.postcode || "",
      displayName: result.display_name || "",
    };

    return res.status(200).json({
      success: true,
      message: "Location identified successfully!",
      data: locationData,
      attribution: "© OpenStreetMap contributors",
    });

  } catch (error) {
    console.error("Reverse geocoding error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to identify your location.",
    });
  }
};

module.exports = { reverseGeocode };
