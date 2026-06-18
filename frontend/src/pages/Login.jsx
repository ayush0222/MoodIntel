import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
      const res = await API.post("/login", formData);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      alert("Login Successful");
      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-circle one"></div>
      <div className="auth-bg-circle two"></div>

      <div className="auth-left">
        <Link to="/" className="auth-logo">
          🧠 MoodIntel
        </Link>

        <h1>Welcome Back</h1>

        <h2>AI-Powered Mental Health Monitoring</h2>

        <p>
          Track mood, sleep, stress, voice, video and text-based emotional
          health patterns with intelligent AI insights.
        </p>

        <div className="auth-feature-list">
          <div>✅ Daily mood tracking</div>
          <div>✅ AI risk prediction</div>
          <div>✅ Voice & video emotion analysis</div>
          <div>✅ Weekly mental health reports</div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <span className="auth-badge">Secure Login</span>

          <h2>Login to your account</h2>

          <p className="auth-subtitle">
            Continue your wellness journey with MoodIntel.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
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
                  placeholder="Enter your password"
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

            <button type="submit" className="auth-submit-btn">
              Login
            </button>
          </form>

          <p className="auth-footer-text">
            Don’t have an account? <Link to="/register">Create Account</Link>
          </p>

          <Link to="/" className="back-home-link">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;