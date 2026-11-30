import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { useLocation } from "../../context/LocationContext";
import ManualLocationSelector from "./components/ManualLocationSelector";
import "./CropDetails.css";

function CropDetails() {
  const { slug } = useParams();

  const [crop, setCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLocationSelector, setShowLocationSelector] = useState(false);

  const { userLocation, locationLoading, locationError } = useLocation();

  useEffect(() => {
    if (locationLoading) return;

    const fetchCropDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const API_URL = import.meta.env.VITE_API_URL;
        const queryParams = new URLSearchParams();

        if (userLocation?.state) {
          queryParams.append("state", userLocation.state);
        }

        const queryString = queryParams.toString();

        const url = `${API_URL}/api/crops/${slug}${
          queryString ? `?${queryString}` : ""
        }`;

        const response = await fetch(url);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Crop not found");
        }

        setCrop(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCropDetails();
  }, [slug, userLocation, locationLoading]);

  const regional = crop?.regionalRecommendation;

  const sections = [
    { title: "Growing Season", content: crop?.growingSeason?.join(", ") },
    { title: "Soil Requirements", content: crop?.soil },
    { title: "Climate Requirements", content: crop?.climate },
    { title: "Sowing Guide", content: crop?.sowing },
    { title: "Fertilizer Guide", content: crop?.fertilizers },
    { title: "Irrigation Guide", content: crop?.irrigation },
    { title: "Common Pests", content: crop?.commonPests?.join(", ") },
    { title: "Harvesting", content: crop?.harvesting },
  ];

  return (
    <>
      <Navbar />

      <main className="crop-details-page">
        {loading ? (
          <p className="crop-loading">Loading crop guide...</p>
        ) : error ? (
          <p className="crop-error">{error}</p>
        ) : crop ? (
          <>
            {/* Crop Hero Section */}
            <section className="crop-details-hero">
              <div className="crop-details-image">
                <img src={crop.image} alt={crop.name} />
              </div>

              <div className="crop-details-intro">
                <span>{crop.category}</span>
                <h1>{crop.name}</h1>
                <h3>{crop.hindi}</h3>
                <p>
                  {crop.description ||
                    `Explore cultivation information and farming guidance for ${crop.name}.`}
                </p>
              </div>
            </section>

            {/* Location Information */}

            {/* Location Information */}
            <div className="crop-location-info">
              <div>
                {locationLoading ? (
                  <p>Detecting your location...</p>
                ) : userLocation ? (
                  <p>
                    📍 Farming recommendations for{" "}
                    <strong>
                      {userLocation.district
                        ? `${userLocation.district}, `
                        : ""}
                      {userLocation.state}
                    </strong>
                  </p>
                ) : (
                  <p>{locationError || "No location selected yet."}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowLocationSelector((prev) => !prev)}
              >
                {showLocationSelector ? "Close" : "Change Location"}
              </button>
            </div>

            {showLocationSelector && (
              <div className="crop-location-selector">
                <ManualLocationSelector
                  onLocationSaved={() => setShowLocationSelector(false)}
                />
              </div>
            )}

            {/* Regional Recommendation */}
            {userLocation?.state &&
              (regional ? (
                <section className="regional-recommendation">
                  <div className="regional-heading">
                    <span>LOCATION-BASED GUIDANCE</span>
                    <h2>Recommendations for Your Region</h2>
                    <p>
                      {crop.name} cultivation guidance for{" "}
                      <strong>{regional.state}</strong>.
                    </p>
                  </div>

                  <div className="regional-grid">
                    {regional.agroClimaticZone && (
                      <article>
                        <h3>Agro-Climatic Zone</h3>
                        <p>{regional.agroClimaticZone}</p>
                      </article>
                    )}

                    {regional.season && (
                      <article>
                        <h3>Growing Season</h3>
                        <p>{regional.season}</p>
                      </article>
                    )}

                    {regional.sowing && (
                      <article>
                        <h3>Sowing Recommendations</h3>
                        <p>{regional.sowing}</p>
                      </article>
                    )}

                    {regional.irrigation && (
                      <article>
                        <h3>Irrigation Guidance</h3>
                        <p>{regional.irrigation}</p>
                      </article>
                    )}

                    {regional.fertilizers && (
                      <article>
                        <h3>Fertilizer Recommendations</h3>
                        <p>{regional.fertilizers}</p>
                      </article>
                    )}
                  </div>

                  {regional.precautions?.length > 0 && (
                    <div className="regional-precautions">
                      <h3>Important Precautions</h3>
                      <ul>
                        {regional.precautions.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="regional-source-info">
                    {regional.source && (
                      <p>
                        <strong>Information Source:</strong> {regional.source}
                      </p>
                    )}

                    {regional.lastVerified && (
                      <p>
                        <strong>Last verified:</strong>{" "}
                        {new Date(regional.lastVerified).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )}
                      </p>
                    )}

                    {regional.sourceUrl && (
                      <a
                        href={regional.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Source ↗
                      </a>
                    )}
                  </div>

                  <div className="regional-disclaimer">
                    <strong>Important:</strong> These recommendations are
                    general regional guidance. Actual fertilizer and irrigation
                    requirements may vary with soil conditions, crop variety,
                    rainfall and farming practices. Consult your nearest KVK
                    before making important farming decisions.
                  </div>
                </section>
              ) : (
                <section className="regional-recommendation">
                  <div className="regional-heading">
                    <span>REGIONAL GUIDANCE</span>
                    <h2>Recommendations Coming Soon</h2>
                    <p>
                      We are working on location-specific {crop.name} farming
                      recommendations for {userLocation.state}.
                    </p>
                  </div>
                  <p>
                    Meanwhile, you can refer to the general farming guide below.
                  </p>
                </section>
              ))}

            {/* General Crop Guide */}
            <section className="crop-guide-content">
              <div className="crop-guide-heading">
                <span>FASALVISTAAR KNOWLEDGE CENTER</span>
                <h2>Complete Farming Guide</h2>
                <p>Everything you need to know about growing {crop.name}.</p>
              </div>

              <div className="crop-guide-grid">
                {sections.map((section) => (
                  <article className="crop-guide-card" key={section.title}>
                    <h3>{section.title}</h3>
                    <p>
                      {section.content ||
                        "Detailed information will be added soon."}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </>
  );
}

export default CropDetails;
