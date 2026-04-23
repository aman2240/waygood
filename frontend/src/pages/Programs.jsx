import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    country: "",
    field: "",
    degreeLevel: "",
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

    loadPrograms();
  }, [navigate, pagination.page, filters]);

  const loadPrograms = async () => {
    try {
      setLoading(true);
      const data = await api.getPrograms({
        country: filters.country || undefined,
        field: filters.field || undefined,
        degreeLevel: filters.degreeLevel || undefined,
        q: filters.q || undefined,
        page: pagination.page,
        limit: pagination.limit,
      });

      if (data.success && Array.isArray(data.data)) {
        setPrograms(data.data);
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
      setError(err.message || "Failed to load programs");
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
            <li><a href="/universities">Universities</a></li>
            <li><a href="/programs" style={{ color: "#1e40af", fontWeight: "700" }}>Programs</a></li>
          </ul>
        </div>
        <div className="navbar-right">
          <button onClick={() => navigate("/dashboard")} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <h1>Explore Programs</h1>
        <p className="section-subtitle">Find the perfect study program for your goals</p>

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
                placeholder="e.g., Canada"
                value={filters.country}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                Field
              </label>
              <input
                type="text"
                name="field"
                placeholder="e.g., Computer Science"
                value={filters.field}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                Degree Level
              </label>
              <select
                name="degreeLevel"
                value={filters.degreeLevel}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              >
                <option value="">All Levels</option>
                <option value="bachelor">Bachelor</option>
                <option value="master">Master</option>
                <option value="phd">PhD</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                Search
              </label>
              <input
                type="text"
                name="q"
                placeholder="Search program name..."
                value={filters.q}
                onChange={handleFilterChange}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p>Loading programs...</p>
        ) : programs.length > 0 ? (
          <>
            <div className="programs-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px", marginBottom: "40px" }}>
              {programs.map((prog) => (
                <div key={prog._id} className="recommendation-card" style={{ border: "1px solid #e5e7eb" }}>
                  <div className="rec-header">
                    <h3 style={{ fontSize: "16px" }}>{prog.title}</h3>
                  </div>
                  <p className="rec-field">{prog.field}</p>
                  <p className="rec-location">{prog.city}, {prog.country}</p>
                  <p className="rec-level">{prog.degreeLevel}</p>
                  <p className="rec-tuition">Tuition: ${prog.tuitionFeeUsd.toLocaleString()}</p>
                  <div style={{ marginTop: "12px", fontSize: "13px", color: "#666" }}>
                    <p><strong>Intakes:</strong> {(prog.intakes || []).join(", ") || "N/A"}</p>
                    {prog.minimumIelts && (
                      <p><strong>Min IELTS:</strong> {prog.minimumIelts}</p>
                    )}
                    {prog.scholarshipAvailable && (
                      <p style={{ color: "#10b981", fontWeight: "600" }}>✓ Scholarship Available</p>
                    )}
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
          <p className="empty-state">No programs found. Try adjusting your filters.</p>
        )}
      </div>
    </div>
  );
}
