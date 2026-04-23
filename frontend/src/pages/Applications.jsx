import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    programId: "",
    universityId: "",
    destinationCountry: "",
    intake: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    loadApplications(token);
  }, [navigate]);

  const loadApplications = async (token) => {
    try {
      const [appsData, progsData, unisData] = await Promise.all([
        api.getApplications(token),
        api.getPrograms({ limit: 100 }),
        api.getUniversities({ limit: 100 }),
      ]);

      if (Array.isArray(appsData)) {
        setApplications(appsData);
      }
      if (progsData.success && Array.isArray(progsData.data)) {
        setPrograms(progsData.data);
      }
      if (unisData.success && Array.isArray(unisData.data)) {
        setUniversities(unisData.data);
      }
    } catch (err) {
      setError(err.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateApplication = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!formData.programId || !formData.universityId || !formData.destinationCountry || !formData.intake) {
      setError("All fields are required");
      return;
    }

    try {
      const result = await api.createApplication(
        {
          programId: formData.programId,
          universityId: formData.universityId,
          destinationCountry: formData.destinationCountry,
          intake: formData.intake,
        },
        token
      );

      if (result.success) {
        setApplications((prev) => [...prev, result.data]);
        setFormData({
          programId: "",
          universityId: "",
          destinationCountry: "",
          intake: "",
        });
        setShowForm(false);
        setError("");
      }
    } catch (err) {
      setError(err.message || "Failed to create application");
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    const token = localStorage.getItem("token");
    try {
      const result = await api.updateApplicationStatus(appId, newStatus, token);
      if (result.success) {
        setApplications((prev) =>
          prev.map((app) => (app._id === appId ? result.data : app))
        );
      }
    } catch (err) {
      setError(err.message || "Failed to update application status");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <nav className="navbar">
          <div className="navbar-left">
            <h2>Waygood</h2>
          </div>
        </nav>
        <div className="dashboard-content">
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-left">
          <h2>Waygood</h2>
          <ul className="nav-links">
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/applications" style={{ color: "#1e40af", fontWeight: "700" }}>Applications</a></li>
            <li><a href="/universities">Universities</a></li>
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
        <h1>My Applications</h1>
        <p className="section-subtitle">Manage your study abroad applications</p>

        {error && <div className="error-message">{error}</div>}

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
          style={{ marginBottom: "20px" }}
        >
          {showForm ? "Cancel" : "New Application"}
        </button>

        {showForm && (
          <div className="application-form" style={{ marginBottom: "40px", padding: "20px", background: "white", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
            <h2>Create New Application</h2>
            <form onSubmit={handleCreateApplication}>
              <div style={{ marginBottom: "16px" }}>
                <label htmlFor="programId" style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                  Program
                </label>
                <select
                  id="programId"
                  name="programId"
                  value={formData.programId}
                  onChange={handleFormChange}
                  required
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
                >
                  <option value="">Select a program</option>
                  {programs.map((prog) => (
                    <option key={prog._id} value={prog._id}>
                      {prog.title} - {prog.country}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label htmlFor="universityId" style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                  University
                </label>
                <select
                  id="universityId"
                  name="universityId"
                  value={formData.universityId}
                  onChange={handleFormChange}
                  required
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
                >
                  <option value="">Select a university</option>
                  {universities.map((uni) => (
                    <option key={uni._id} value={uni._id}>
                      {uni.name} - {uni.country}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label htmlFor="destinationCountry" style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                  Destination Country
                </label>
                <input
                  type="text"
                  id="destinationCountry"
                  name="destinationCountry"
                  value={formData.destinationCountry}
                  onChange={handleFormChange}
                  required
                  placeholder="e.g., Canada"
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label htmlFor="intake" style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>
                  Intake
                </label>
                <input
                  type="text"
                  id="intake"
                  name="intake"
                  value={formData.intake}
                  onChange={handleFormChange}
                  required
                  placeholder="e.g., Fall 2024"
                  style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" }}
                />
              </div>

              <button type="submit" className="btn-primary">
                Create Application
              </button>
            </form>
          </div>
        )}

        {applications.length > 0 ? (
          <table className="applications-table">
            <thead>
              <tr>
                <th>University</th>
                <th>Program</th>
                <th>Country</th>
                <th>Intake</th>
                <th>Status</th>
                <th>Applied On</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>{app.university?.name || "N/A"}</td>
                  <td>{app.program?.title || "N/A"}</td>
                  <td>{app.destinationCountry}</td>
                  <td>{app.intake}</td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className={`status-${app.status}`}
                      style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: "600" }}
                    >
                      <option value="draft">Draft</option>
                      <option value="submitted">Submitted</option>
                      <option value="under-review">Under Review</option>
                      <option value="offer-received">Offer Received</option>
                      <option value="visa-processing">Visa Processing</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty-state">No applications yet. Create one to get started!</p>
        )}
      </div>
    </div>
  );
}
