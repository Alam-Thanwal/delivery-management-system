
import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";

import API from "../services/api";
import "./Riders.css";

function Riders() {
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchRiders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/users/riders");

      setRiders(response.data.riders || []);
    } catch (error) {
      console.error("Fetch riders error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load riders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiders();
  }, []);

  const filteredRiders = riders.filter((rider) => {
    const searchText = search.toLowerCase().trim();

    if (!searchText) {
      return true;
    }

    return (
      rider.name?.toLowerCase().includes(searchText) ||
      rider.email?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="riders-page">
      <div className="riders-header">
        <div>
          <h1>Riders</h1>
          <p>Manage and monitor delivery riders.</p>
        </div>
      </div>

      {!loading && !error && riders.length > 0 && (
        <div className="riders-toolbar">
          <div className="rider-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>
        </div>
      )}

      {loading && (
        <div className="riders-empty">
          <div className="riders-empty-icon">
            <Users size={28} />
          </div>

          <h3>Loading riders...</h3>

          <p>
            Please wait while rider information is
            being loaded.
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="riders-empty">
          <div className="riders-empty-icon">
            <Users size={28} />
          </div>

          <h3>Unable to load riders</h3>

          <p>{error}</p>
        </div>
      )}

      {!loading &&
        !error &&
        riders.length === 0 && (
          <div className="riders-empty">
            <div className="riders-empty-icon">
              <Users size={28} />
            </div>

            <h3>No riders found</h3>

            <p>
              There are currently no delivery riders
              available.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        riders.length > 0 &&
        filteredRiders.length === 0 && (
          <div className="riders-empty">
            <div className="riders-empty-icon">
              <Search size={28} />
            </div>

            <h3>No matching riders</h3>

            <p>
              Try searching with a different name or
              email.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        filteredRiders.length > 0 && (
          <div className="riders-grid">
            {filteredRiders.map((rider) => (
              <div
                className="rider-card"
                key={rider._id}
              >
                <div className="rider-card-top">
                  <div className="rider-avatar">
                    {rider.name
                      ?.charAt(0)
                      .toUpperCase() || "R"}
                  </div>

                  <div className="rider-status">
                    <span />
                    Active
                  </div>
                </div>

                <div className="rider-info">
                  <h3>{rider.name}</h3>

                  <p>{rider.email}</p>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

export default Riders;
