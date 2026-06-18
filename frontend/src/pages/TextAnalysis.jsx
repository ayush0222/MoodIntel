import { useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";

const TextAnalysis = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const analyzeText = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!text.trim()) {
        alert("Please write something first.");
        return;
      }

      const res = await API.post(
        "/analyze-text",
        { text },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(res.data);
    } catch (error) {
      alert(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          "Text analysis failed"
      );
    }
  };

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">💬 NLP Mood Analysis</span>

          <h1>Text Mood Analysis</h1>

          <p>
            Write how you feel today. The AI will analyze your emotional tone,
            mood, risk level and mental health indicators from your text.
          </p>
        </div>

        <div className="page-card">
          <div className="input-group">
            <label>Your Thoughts</label>

            <textarea
              className="large-textarea"
              placeholder="Example: I feel tired, stressed and unable to focus today..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="action-row">
            <button onClick={analyzeText} className="primary-action">
              Analyze Text
            </button>

            <button
              className="secondary-action"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </button>
          </div>

          {result && (
            <div className="result-box">
              <h2>Analysis Result</h2>

              <div className="result-grid">
                <div>
                  <span>Detected Mood</span>
                  <h3>{result.detected_mood}</h3>
                </div>

                <div>
                  <span>Risk Level</span>
                  <h3>{result.risk_level}</h3>
                </div>

                <div>
                  <span>Polarity Score</span>
                  <h3>{result.polarity}</h3>
                </div>
              </div>

              <p className="medical-note">
                This result is AI-based early awareness only, not a medical
                diagnosis.
              </p>
            </div>
          )}
        </div>

        <div className="page-info-grid">
          <div className="info-card">
            <h3>How it works?</h3>
            <p>
              The system uses NLP sentiment analysis to understand emotional
              tone from written thoughts.
            </p>
          </div>

          <div className="info-card">
            <h3>Best practice</h3>
            <p>
              Write naturally and honestly for better analysis quality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextAnalysis;