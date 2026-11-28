import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { useLocation } from "../../context/LocationContext";
import ManualLocationSelector from "./components/ManualLocationSelector";
import "./Knowledge.css";

function Knowledge() {
  const [search, setSearch] = useState("");
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const {
    userLocation,
    locationLoading,
    locationError,
    locationAttempted,
    detectLocation,
  } = useLocation();

  useEffect(() => {
    if (!locationAttempted && !locationLoading) {
      detectLocation().catch(() => {});
    }
  }, [locationAttempted, locationLoading, detectLocation]);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/crops`,
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch crops");
        }

        setCrops(result.data);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchCrops();
  }, []);

  const filteredCrops = crops.filter((crop) =>
    `${crop.name} ${crop.hindi}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Navbar />
      <main className="knowledge-page">
        {/* Hero Section */}
        <section className="knowledge-hero">
          <div className="knowledge-hero-content">
            <span>FASALVISTAAR KNOWLEDGE CENTER</span>

            <h1>
              Grow Better with the
              <em> Right Knowledge.</em>
            </h1>

            <p>
              Explore crop guides, farming practices and useful agricultural
              information to make better farming decisions.
            </p>

            <div className="crop-search">
              <input
                type="text"
                placeholder="Search crops... e.g. Wheat, Rice"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span>⌕</span>
            </div>
          </div>
        </section>
        <div className="farmer-location-status">
          {locationLoading ? (
            <p>Detecting your location...</p>
          ) : userLocation ? (
            <p>
              <span>📍</span>
              Showing farming information for{" "}
              <strong>
                {userLocation.district}, {userLocation.state}
              </strong>
            </p>
          ) : (
            <p>
              {locationError ||
                "Location unavailable. You can still explore crop guides."}
            </p>
          )}
        </div>
        <ManualLocationSelector />

        {/* Explore Crops */}
        <section className="explore-crops">
          <div className="explore-heading">
            <div>
              <span>EXPLORE AGRICULTURE</span>
              <h2>Explore Different Crops</h2>
              <p>
                Find useful information and farming guides for different crops.
              </p>
            </div>

            <span className="crop-count">{filteredCrops.length} Crops</span>
          </div>

          <div className="knowledge-crop-grid">
            {loading ? (
              <p className="no-crops">Loading crops...</p>
            ) : error ? (
              <p className="no-crops">{error}</p>
            ) : filteredCrops.length > 0 ? (
              filteredCrops.map((crop) => (
                <div className="knowledge-crop-card" key={crop.slug}>
                  <img src={crop.image} alt={crop.name} loading="lazy" />

                  <div className="knowledge-crop-info">
                    <span className="crop-category">{crop.category}</span>

                    <h3>{crop.name}</h3>

                    <p>{crop.hindi}</p>

                    <Link to={`/knowledge/${crop.slug}`}>
                      Explore Guide <span>→</span>
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-crops">
                No crops found. Try searching another crop.
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Knowledge;
