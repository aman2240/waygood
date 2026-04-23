import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [applications, setApplications] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      navigate("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    setStudentId(parsedUser.id); // Use the user ID from stored user object
    loadDashboard(token, parsedUser.id);
  }, [navigate]);

  const loadDashboard = async (token, userId) => {
    try {
      const [dashboardData, applicationsData, universitiesData, recommendationsData] = 
        await Promise.all([
          api.getUserDashboard(token),
          api.getApplications(token),
          api.getUniversities({ limit: 6 }),
          api.getRecommendations(userId, token),
        ]);

      if (dashboardData.success) {
        setDashboard(dashboardData.data);
      }
      if (applicationsData.success && Array.isArray(applicationsData.data)) {
        setApplications(applicationsData.data);
      } else if (Array.isArray(applicationsData)) {
        setApplications(applicationsData);
      }
      if (universitiesData.success && Array.isArray(universitiesData.data)) {
        setUniversities(universitiesData.data);
      }
      if (recommendationsData.success && recommendationsData.data?.recommendations) {
        setRecommendations(recommendationsData.data.recommendations);
      }
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return <div className="dashboard-container"><p>Loading...</p></div>;
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="navbar-left">
          <h2>Waygood</h2>
          <ul className="nav-links">
            <li><a href="#" onClick={() => setActiveTab("overview")}>Overview</a></li>
            <li><a href="#" onClick={() => setActiveTab("applications")}>Applications</a></li>
            <li><a href="#" onClick={() => setActiveTab("universities")}>Universities</a></li>
            <li><a href="#" onClick={() => setActiveTab("recommendations")}>Recommendations</a></li>
          </ul>
        </div>
        <div className="navbar-right">
          <span className="user-name">{user?.fullName}</span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        {error && <div className="error-message">{error}</div>}

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <section className="dashboard-section">
            <h1>Welcome, {user?.fullName}!</h1>
            <p className="section-subtitle">Your study abroad journey starts here</p>

            {dashboard && (
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>{dashboard.totalApplications || 0}</h3>
                  <p>Total Applications</p>
                </div>
                <div className="stat-card">
                  <h3>{dashboard.pendingApplications || 0}</h3>
                  <p>Pending Applications</p>
                </div>
                <div className="stat-card">
                  <h3>{dashboard.acceptedApplications || 0}</h3>
                  <p>Accepted Offers</p>
                </div>
                <div className="stat-card">
                  <h3>{recommendations.length || 0}</h3>
                  <p>Recommendations</p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <section className="dashboard-section">
            <h2>Your Applications</h2>
            {applications.length > 0 ? (
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>University</th>
                    <th>Program</th>
                    <th>Country</th>
                    <th>Status</th>
                    <th>Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td>{app.university?.name || "N/A"}</td>
                      <td>{app.program?.title || "N/A"}</td>
                      <td>{app.program?.country || "N/A"}</td>
                      <td className={`status-${app.status}`}>{app.status}</td>
                      <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="empty-state">No applications yet. Explore universities and start applying!</p>
            )}
          </section>
        )}

        {/* Universities Tab */}
        {activeTab === "universities" && (
          <section className="dashboard-section">
            <h2>Explore Universities</h2>
            <p className="section-subtitle">Discover the best universities for your study abroad</p>
            {universities.length > 0 ? (
              <div className="universities-grid">
                {universities.map((uni) => (
                  <div key={uni._id} className="university-card">
                    <h3>{uni.name}</h3>
                    <p className="uni-country">{uni.country}</p>
                    <p className="uni-city">{uni.city}</p>
                    {uni.qsRanking && <p className="uni-ranking">QS Ranking: #{uni.qsRanking}</p>}
                    {uni.scholarshipAvailable && <span className="uni-badge">Scholarship Available</span>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">Loading universities...</p>
            )}
          </section>
        )}

        {/* Recommendations Tab */}
        {activeTab === "recommendations" && (
          <section className="dashboard-section">
            <h2>Personalized Recommendations</h2>
            <p className="section-subtitle">Based on your profile and preferences</p>
            {recommendations.length > 0 ? (
              <div className="recommendations-grid">
                {recommendations.map((rec) => (
                  <div key={rec._id} className="recommendation-card">
                    <div className="rec-header">
                      <h3>{rec.title}</h3>
                      <span className="rec-score">{rec.matchScore}% Match</span>
                    </div>
                    <p className="rec-field">{rec.field}</p>
                    <p className="rec-location">{rec.city}, {rec.country}</p>
                    <p className="rec-level">{rec.degreeLevel}</p>
                    <p className="rec-tuition">Tuition: ${rec.tuitionFeeUsd.toLocaleString()}</p>
                    <div className="rec-reasons">
                      <p className="reasons-label">Why recommended:</p>
                      <ul>
                        {rec.reasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">No recommendations available. Complete your profile to get personalized recommendations.</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
