import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Home.css";
import "../styles/Page.css";

const Home = () => {
  const token = localStorage.getItem("token");

const protectedLink = (path) => {
  return token ? path : "/login";
};
  return (
    <div className="app-page">
      <Navbar />

      <section className="home-hero">
        <div className="home-hero-left">
          <span className="hero-badge">
            🧠 AI-Powered Bipolar Disorder Detection System
          </span>

          <h1>
            Early Detection of Bipolar Disorder Using Text, Voice, Video and Behavioral Patterns
          </h1>

          <p>
            MoodIntel is a multimodal artificial intelligence platform designed for early bipolar disorder detection. The system analyzes daily mood logs, sleep patterns, stress levels, text sentiment, speech characteristics and facial expressions to identify possible mood instability and bipolar risk patterns.
          </p>

          <div className="hero-buttons">
            <Link to={protectedLink("/dashboard")}>
              <button className="primary-btn">Open Dashboard</button>
            </Link>

            <Link to={protectedLink("/voice-analysis")}>
              <button className="secondary-btn">Try Voice Analysis</button>
            </Link>
          </div>

          <div className="hero-mini-stats">
            <div>
              <h3>24/7</h3>
              <p>Mood Tracking</p>
            </div>

            <div>
              <h3>AI</h3>
              <p>Risk Prediction</p>
            </div>

            <div>
              <h3>Multi</h3>
              <p>Input Analysis</p>
            </div>
          </div>
        </div>

        <div className="home-hero-right">
          <div className="ai-glow-card">
            <div className="brain-circle">🧠</div>

            <h2>Today’s Wellness Snapshot</h2>

            <div className="snapshot-row">
              <span>😊 Mood</span>
              <b>Stable</b>
            </div>

            <div className="snapshot-row">
              <span>😴 Sleep</span>
              <b>Monitored</b>
            </div>

            <div className="snapshot-row">
              <span>🎤 Voice</span>
              <b>Emotion Ready</b>
            </div>

            <div className="snapshot-row">
              <span>🎥 Face</span>
              <b>Expression AI</b>
            </div>

            <div className="snapshot-risk">
              <p>AI Risk Status</p>
              <h3>Personalized Insights</h3>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="home-section about-modern">
        <div>
          <span className="section-label">About</span>
          <h2>Why MoodIntel?</h2>
          <p>
            Bipolar disorder is often diagnosed years after symptoms first appear. Early signs such as mood fluctuations, sleep disturbances, emotional instability and abnormal energy changes are frequently ignored.
          </p>
          <p>
            MoodIntel continuously monitors behavioral and emotional indicators using multimodal AI analysis. By combining daily mental health tracking with text, voice and facial emotion recognition, the system helps identify potential bipolar disorder patterns at an early stage.
          </p>
        </div>

        <div className="about-points">
          <div>✅ Early Bipolar Risk Detection</div>
          <div>✅ Multimodal AI Analysis</div>
          <div>✅ Text Sentiment Recognition</div>
          <div>✅ Voice Emotion Detection</div>
          <div>✅ Facial Expression Analysis</div>
        </div>
      </section>

      <section id="features" className="home-section">
        <div className="section-center">
          <span className="section-label">Features</span>
          <h2>Advanced AI Features for Bipolar Disorder Early Detection</h2>
          <p>
            A complete AI-powered platform to track emotional health from
            multiple signals.
          </p>
        </div>

        <div className="premium-feature-grid">
          <div className="premium-feature-card">
            <div className="feature-icon">📝</div>
            <h3>Daily Behavioral Tracking</h3>
            <p>
              Track mood, sleep, energy level, stress and emotional changes every day.
            </p>
          </div>

          <div className="premium-feature-card">
            <div className="feature-icon">🤖</div>
            <h3>Bipolar Risk Prediction</h3>
            <p>
              AI evaluates mood instability patterns and predicts bipolar disorder risk levels.
            </p>
          </div>

          <div className="premium-feature-card">
            <div className="feature-icon">💬</div>
            <h3>Text Emotion Analysis</h3>
            <p>
              Natural Language Processing detects emotional tone, depressive indicators and mood fluctuations.
            </p>
          </div>

          <div className="premium-feature-card">
            <div className="feature-icon">🎤</div>
            <h3>Speech & Voice Analysis</h3>
            <p>
              Analyze speech patterns, emotional tone and vocal characteristics associated with mood changes.
            </p>
          </div>

          <div className="premium-feature-card">
            <div className="feature-icon">🎥</div>
            <h3>Facial Emotion Recognition</h3>
            <p>
              Detect emotional expressions, attention patterns and behavioral signals using computer vision.
            </p>
          </div>

          <div className="premium-feature-card">
            <div className="feature-icon">📊</div>
            <h3>Multimodal Risk Reports</h3>
            <p>
              Generate daily, 15-day and 30-day bipolar risk assessment reports.
            </p>
          </div>
        </div>
      </section>

      <section className="home-section workflow-section">
        <div className="section-center">
          <span className="section-label">Workflow</span>
          <h2>How It Works</h2>
        </div>

        <div className="workflow-grid">
          <div className="workflow-step">
            <span>01</span>
            <h3>Login Securely</h3>
            <p>User creates account and securely logs in using JWT auth.</p>
          </div>

          <div className="workflow-step">
            <span>02</span>
            <h3>Add Daily Logs</h3>
            <p>User records mood, sleep, stress, energy and notes.</p>
          </div>

          <div className="workflow-step">
            <span>03</span>
            <h3>Multimodal AI Processing</h3>
            <p>AI combines text, speech, facial expressions and behavioral patterns.</p>
          </div>

          <div className="workflow-step">
            <span>04</span>
            <h3>Receive Bipolar Risk Assessment</h3>
            <p>Generate bipolar risk score, symptom indicators and personalized care recommendations.</p>
          </div>
        </div>
      </section>

      <section className="home-section wellness-section">
        <div>
          <span className="section-label">Wellness Insights</span>
          <h2>Designed For Early Bipolar Disorder Awareness</h2>
          <p>
            MoodIntel focuses on detecting long-term mood instability patterns including depressive episodes, elevated mood states, sleep disruption, emotional fluctuations and behavioral changes commonly associated with bipolar disorder.
          </p>
        </div>

        <div className="wellness-card-list">
          <div>🌙 Sleep Pattern Monitoring</div>
          <div>⚡ Energy Level Analysis</div>
          <div>🧠 Mood Instability Detection</div>
          <div>📈 Bipolar Risk Trend Analysis</div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Start Your Bipolar Risk Assessment Journey</h2>
        <p>
          Monitor emotional patterns, detect mood instability and gain AI-powered insights for early bipolar disorder awareness.
        </p>

        <Link to="/dashboard">
          <button className="primary-btn">Go to Dashboard</button>
        </Link>
      </section>

      <section id="contact" className="premium-contact">
  <div className="contact-left">
    <span className="section-label">Contact & Support</span>

    <h2>We’re Here For Your Mental Wellness Journey</h2>

    <p>
      MoodIntel is designed to support early awareness and self-monitoring.
      For serious emotional distress, always contact a qualified mental health
      professional or emergency support service.
    </p>

    <div className="contact-info-grid">
      <div className="contact-info-card">
        <h3>📧 Email Support</h3>
        <p>support@mindtrackai.com</p>
      </div>

      <div className="contact-info-card">
        <h3>🕒 Availability</h3>
        <p>AI monitoring available 24/7</p>
      </div>

      <div className="contact-info-card">
        <h3>🚨 Emergency</h3>
        <p>Use emergency support if you feel unsafe.</p>
      </div>
    </div>
  </div>

  <div className="contact-right">
    <h3>Quick Support</h3>

    <input type="text" placeholder="Your Name" />
    <input type="email" placeholder="Your Email" />
    <textarea placeholder="Write your concern..." />

    <button
  onClick={() => {
    if (!token) {
      alert("Please login first to contact support.");
      return;
    }

    alert("Message submitted successfully.");
  }}
>
  Send Message
</button>

    <Link to={protectedLink("/emergency-support")}>
      <button className="emergency-outline">
        Emergency Support
      </button>
    </Link>
  </div>
</section>

<footer className="premium-footer">
  <div className="footer-brand">
    <h2>🧠 MoodIntel</h2>
    <p>
      AI-powered bipolar disorder early detection platform using multimodal analysis of mood, sleep, text, voice and facial emotion patterns.
    </p>
  </div>

  <div className="footer-links">
    <h3>Explore</h3>
    <Link to="/home">Home</Link>
    <Link to="/dashboard">Dashboard</Link>
    <Link to="/reports">Reports</Link>
    <Link to="/analysis-history">History</Link>
  </div>

  <div className="footer-links">
    <h3>AI Tools</h3>
    <Link to="/text-analysis">Text Analysis</Link>
    <Link to="/voice-analysis">Voice Analysis</Link>
    <Link to="/video-analysis">Video Analysis</Link>
    <Link to="/emergency-support">Emergency Support</Link>
  </div>

  <div className="footer-links">
    <h3>Disclaimer</h3>
    <p>
      This platform is for early awareness only and does not replace medical
      diagnosis or professional treatment.
    </p>
  </div>

  <div className="footer-bottom">
    <p>© 2026 MoodIntel. Built for Mental Health Awareness.</p>
  </div>
</footer>
    </div>
  );
};

export default Home;