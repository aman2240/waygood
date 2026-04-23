import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Universities() {
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    country: "",
    q: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    loadUniversities();
  }, [navigate, pagination.page, filters]);

  const loadUniversities = async () => {
    try {
      setLoading(true);
      const data = await api.getUniversities({
        country: filters.country || undefined,
        q: filters.q || undefined,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (data.success && Array.isArray(data.data)) {
        setUniversities(data.data);
        if (data.meta) {
          setPagination((prev) => ({
            ...prev,
            total: data.meta.total,
            totalPages: data.meta.totalPages,
          }));
        }
      }
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load universities");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination((prev) => ({
        ...prev,
        page: newPage,
      }));
    }
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-left">
          <h2>Waygood</h2>
          <ul className="nav-links">
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/applications">Applications</a></li>
            <li><a href="/universities" style={{ color: "#1e40af", fontWeight: "700" }}>Universities</a></li>
            <li><a href="/programs">Programs</a></li>
          </ul>
        </div>
        <div className="navbar-right">
          <button onClick={() => navigate("/dashboard")} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <h1>Explore Universities</h1>
        <p className="section-subtitle">Discover the best universities for your study abroad journey</p>

        {error && <div className="error-message">{error}</div>}

        <div style={{ marginBottom: "30px", background: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <h3>Filters</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                Country
              </label>
              <input
                type="text"
                name="country"
                placeholder="e.g., Canada, USA, UK"
                value={filters.country}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                Search
              </label>
              <input
                type="text"
                name="q"
                placeholder="Search university name..."
                value={filters.q}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p>Loading universities...</p>
        ) : universities.length > 0 ? (
          <>
            <div className="universities-grid">
              {universities.map((uni) => (
                <div key={uni._id} className="university-card">
                  <h3>{uni.name}</h3>
                  <p className="uni-country">{uni.country}</p>
                  <p className="uni-city">{uni.city}</p>
                  {uni.qsRanking && (
                    <p className="uni-ranking">QS Ranking: #{uni.qsRanking}</p>
                  )}
                  {uni.scholarshipAvailable && (
                    <span className="uni-badge">Scholarship Available</span>
                  )}
                  <div style={{ marginTop: "12px", fontSize: "14px", color: "#666" }}>
                    <p><strong>Partner Type:</strong> {uni.partnerType || "N/A"}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "30px", display: "flex", justifyContent: "center", gap: "10px", alignItems: "center" }}>
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="btn-secondary"
              >
                Previous
              </button>
              <span style={{ margin: "0 16px", fontWeight: "600" }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <p className="empty-state">No universities found. Try adjusting your filters.</p>
        )}
      </div>
    </div>
  );
}
