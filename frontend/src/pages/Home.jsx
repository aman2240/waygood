import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  React.useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  return (
    <div className="home-container">
      <nav className="navbar-home">
        <h2>Waygood</h2>
        <div className="nav-buttons">
          <button onClick={() => navigate("/login")} className="btn-secondary">Login</button>
          <button onClick={() => navigate("/signup")} className="btn-primary">Sign Up</button>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <h1>Your Path to Study Abroad Starts Here</h1>
          <p>Discover the perfect university and program for your future</p>
          <button onClick={() => navigate("/signup")} className="btn-primary btn-large">
            Get Started
          </button>
        </div>
      </section>

      <section className="features-section">
        <h2>Why Choose Waygood?</h2>
        <div className="features-grid">
          <div className="feature">
            <h3>Smart Recommendations</h3>
            <p>Get personalized university recommendations based on your profile</p>
          </div>
          <div className="feature">
            <h3>Easy Applications</h3>
            <p>Manage all your applications in one place</p>
          </div>
          <div className="feature">
            <h3>Expert Guidance</h3>
            <p>Access counselor support throughout your journey</p>
          </div>
          <div className="feature">
            <h3>Global Network</h3>
            <p>Connect with universities worldwide</p>
          </div>
        </div>
      </section>
    </div>
  );
}
