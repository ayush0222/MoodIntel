import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    gender: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/register", formData);

      alert(res.data.message || "Registration Successful");
      navigate("/login");
    } catch (error) {
      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-circle one"></div>
      <div className="auth-bg-circle two"></div>

      <div className="auth-left">
        <Link to="/" className="auth-logo">
          MoodIntel
        </Link>

        <h1>Create Your Wellness Profile</h1>

        <h2>Start tracking your mental wellness with AI</h2>

        <p>
          Create an account to monitor mood, stress, sleep, voice, video emotion
          insights and personalized mental health reports.
        </p>

        <div className="auth-feature-list">
          <div>✅ Personalized dashboard</div>
          <div>✅ Daily wellness logs</div>
          <div>✅ Text, voice and video analysis</div>
          <div>✅ AI-powered care suggestions</div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card register-card">
          <span className="auth-badge">Create Account</span>

          <h2>Register</h2>

          <p className="auth-subtitle">
            Fill your basic details to begin your wellness tracking.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-two-grid">
              <div className="auth-input-group">
                <label>Age</label>

                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label>Gender</label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn">
              Create Account
            </button>
          </form>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>

          <Link to="/" className="back-home-link">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;