import { useEffect, useState } from "react";
import API from "../services/api";
import SummaryCard from "../components/SummaryCard";
import { Link, useNavigate } from "react-router-dom";
import MoodChart from "../components/MoodChart";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);
  const [riskData, setRiskData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [aiRisk, setAiRisk] = useState(null);
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const latestLog = logs.length > 0 ? logs[0] : null;

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    setUser(userData);

    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const fetchData = async () => {
      try {
        const logsRes = await API.get("/daily-log-history", { headers });
        setLogs(logsRes.data);
      } catch (error) {
        console.log("LOG ERROR", error.response?.data || error);
      }

      try {
        const riskRes = await API.get("/weekly-risk", { headers });
        setRiskData(riskRes.data);
      } catch (error) {
        console.log("RISK ERROR", error.response?.data || error);
      }

      try {
        const summaryRes = await API.get("/dashboard-summary", { headers });
        setSummary(summaryRes.data);
      } catch (error) {
        console.log("SUMMARY ERROR", error.response?.data || error);
      }

      try {
        const aiRes = await API.get("/ai-risk-prediction", { headers });
        setAiRisk(aiRes.data);
      } catch (error) {
        console.log("AI ERROR", error.response?.data || error);
      }

      try {
        const historyRes = await API.get("/analysis-history", { headers });
        setAnalysisHistory(historyRes.data.slice(0, 5));
      } catch (error) {
        console.log("HISTORY ERROR", error.response?.data || error);
      }
    };

    fetchData();
  }, []);

  const saveReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await API.post(
        "/save-weekly-report",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  const downloadAiReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await API.get("/download-ai-report", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const fileURL = window.URL.createObjectURL(new Blob([res.data]));

      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", "MindTrack_AI_Report.pdf");

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert("PDF download failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const chartData = logs.map((log, index) => ({
    date: index + 1,
    mood:
      log.mood === "Happy"
        ? 9
        : log.mood === "Excited"
        ? 10
        : log.mood === "Energetic"
        ? 9
        : log.mood === "Neutral"
        ? 5
        : log.mood === "Sad"
        ? 3
        : log.mood === "Depressed"
        ? 1
        : 2,
  }));

  const getRiskClass = (risk) => {
    if (!risk) return "risk-neutral";
    if (risk.includes("High")) return "risk-high";
    if (risk.includes("Moderate")) return "risk-moderate";
    return "risk-low";
  };

  const getMoodEmoji = (mood) => {
  const map = {
    Happy: "😊",
    Neutral: "😐",
    Sad: "😔",
    Anxious: "😟",
    Irritated: "😠",
    Depressed: "💙",
    Excited: "🤩",
    Energetic: "⚡",
    Angry: "😡",
    Stressed: "😣",
  };

  return map[mood] || "🧠";
};

const latestMood = latestLog?.mood || "N/A";

const averageMoodScore =
  chartData.length > 0
    ? (
        chartData.reduce((sum, item) => sum + item.mood, 0) /
        chartData.length
      ).toFixed(1)
    : "N/A";

  const healthScore =
    latestLog && riskData
      ? Math.max(
          20,
          100 -
            Number(latestLog.stress_level) * 5 +
            Number(latestLog.energy_level) * 2
        )
      : 0;

  return (
    
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
      <Sidebar
      isOpen={isSidebarOpen}
      setIsOpen={setIsSidebarOpen}
    />

      <div className="pro-dashboard">
        <section className="pro-dashboard-hero">
          <div>
            <span className="dashboard-badge">AI Wellness Dashboard</span>

            <h1>Welcome back, {user?.name || "User"} 👋</h1>

            <p>
              Monitor your mood, sleep, stress, energy, voice, video and AI risk
              insights from one intelligent dashboard.
            </p>

            <div className="hero-status-row">
              <span className={getRiskClass(riskData?.risk_level)}>
                Weekly Risk: {riskData?.risk_level || "N/A"}
              </span>

              <span className={getRiskClass(aiRisk?.ai_risk_prediction)}>
                AI Prediction: {aiRisk?.ai_risk_prediction || "N/A"}
              </span>
            </div>
          </div>

          <div className="health-score-card">
            <p>Wellness Score</p>
            <h2>{healthScore || "N/A"}</h2>
            <span>Based on latest mood, stress & energy</span>
          </div>
        </section>

        <section className="pro-stats-grid">
          <SummaryCard title="Mood" value={latestLog?.mood || "N/A"} />

          <SummaryCard
            title="Sleep"
            value={latestLog ? `${latestLog.sleep_hours} hrs` : "N/A"}
          />

          <SummaryCard
            title="Energy"
            value={latestLog ? `${latestLog.energy_level}/10` : "N/A"}
          />

          <SummaryCard
            title="Stress"
            value={latestLog ? `${latestLog.stress_level}/10` : "N/A"}
          />

          <SummaryCard
            title="Weekly Risk"
            value={riskData?.risk_level || "N/A"}
          />

          <SummaryCard
            title="AI Prediction"
            value={aiRisk?.ai_risk_prediction || "N/A"}
          />

          <SummaryCard title="Total Logs" value={summary?.total_logs || 0} />

          <SummaryCard
            title="Avg Sleep"
            value={summary ? `${summary.average_sleep} hrs` : "N/A"}
          />
        </section>

        <section className="dashboard-tools-section">
  <div className="section-title-row">
    <div>
      <h2>AI Detection Tools</h2>
      <p>
        Detect stress, anxiety, depression and bipolar risk using daily logs,
        text, voice and video analysis.
      </p>
    </div>
  </div>

  <div className="main-tool-grid">
    <Link to="/daily-log">
      <div className="tool-card daily-tool">
        <div className="tool-icon">📝</div>
        <h3>Add Daily Log</h3>
        <p>
          Record mood, sleep, stress and energy for accurate weekly prediction.
        </p>
      </div>
    </Link>

    <Link to="/text-analysis">
      <div className="tool-card text-tool">
        <div className="tool-icon">💬</div>
        <h3>Text Analysis</h3>
        <p>
          Analyze emotional tone from written thoughts using NLP.
        </p>
      </div>
    </Link>

    <Link to="/voice-analysis">
      <div className="tool-card voice-tool">
        <div className="tool-icon">🎤</div>
        <h3>Voice Analysis</h3>
        <p>
          Detect mood and emotional risk from live speech patterns.
        </p>
      </div>
    </Link>

    <Link to="/video-analysis">
      <div className="tool-card video-tool">
        <div className="tool-icon">🎥</div>
        <h3>Video Analysis</h3>
        <p>
          Analyze facial expressions, eye status and spoken words.
        </p>
      </div>
    </Link>

    <Link to="/bipolar-risk-report">
  <div className="support-card">
    <span>🧠</span>
    <h3>Bipolar Risk Report</h3>
    <p>Daily, 15-day and 30-day bipolar pattern analysis.</p>
  </div>
</Link>

<Link to="/bipolar-care-plan">
  <div className="support-card">
    <span>🩺</span>
    <h3>Bipolar Care Plan</h3>
    <p>Personalized daily, 15-day and 30-day care strategy.</p>
  </div>
</Link>

  </div>
</section>

<section className="dashboard-tools-section">
  <div className="section-title-row">
    <div>
      <h2>Reports, History & Safety</h2>
      <p>
        View previous analysis, generate reports, download PDF summaries and
        access emergency support.
      </p>
    </div>
  </div>

  <div className="support-tool-grid">
    <Link to="/analysis-history">
      <div className="support-card">
        <span>📈</span>
        <h3>Analysis History</h3>
        <p>View saved text, voice and video analysis records.</p>
      </div>
    </Link>

    <Link to="/reports">
      <div className="support-card">
        <span>📊</span>
        <h3>Weekly Reports</h3>
        <p>Check weekly risk score, mood and recommendations.</p>
      </div>
    </Link>

    <Link to="/personalized-care">
  <div className="support-card">
    <span>🩺</span>
    <h3>Personalized Care</h3>
    <p>AI-based self-care plan from your latest wellness data.</p>
  </div>
</Link>

    <Link to="/emergency-support">
      <div className="support-card emergency-support-card">
        <span>🚨</span>
        <h3>Emergency Support</h3>
        <p>Get immediate self-care and help guidance.</p>
      </div>
    </Link>

    <button onClick={saveReport} className="support-card button-card">
      <span>💾</span>
      <h3>Save Report</h3>
      <p>Save your latest weekly report in database.</p>
    </button>

    <button onClick={downloadAiReport} className="support-card button-card">
      <span>⬇️</span>
      <h3>Download PDF</h3>
      <p>Download AI mental health report as PDF.</p>
    </button>
  </div>
</section>

        <section className="pro-main-grid">
          <div className="pro-panel large-panel mood-widget">
  <div className="widget-header">
    <div>
      <h2>Mood Trend</h2>
      <p className="panel-subtitle">
        Your recent emotional pattern based on daily logs.
      </p>
    </div>

    <div className="mood-chip">
      <span>{getMoodEmoji(latestMood)}</span>
      <div>
        <small>Latest Mood</small>
        <b>{latestMood}</b>
      </div>
    </div>
  </div>

  <div className="mood-mini-stats">
    <div>
      <span>Average Mood Score</span>
      <h3>{averageMoodScore}</h3>
    </div>

    <div>
      <span>Total Logs</span>
      <h3>{logs.length}</h3>
    </div>

    <div>
      <span>Current Stress</span>
      <h3>{latestLog ? `${latestLog.stress_level}/10` : "N/A"}</h3>
    </div>
  </div>

  <div className="mood-chart-box">
    {chartData.length > 0 ? (
      <MoodChart data={chartData} />
    ) : (
      <div className="empty-chart">
        <h3>No mood data yet</h3>
        <p>Add daily logs to generate your mood trend.</p>
      </div>
    )}
  </div>
</div>

          <div className="pro-panel">
            <h2>AI Health Insights</h2>

            <h3>Possible Symptoms</h3>
            <ul>
              {aiRisk?.symptoms?.length > 0 ? (
                aiRisk.symptoms.map((item, index) => (
                  <li key={index}>{item}</li>
                ))
              ) : (
                <li>Add more logs to generate insights.</li>
              )}
            </ul>

            <h3>Personalized Care</h3>
            <ul>
              {aiRisk?.recommendations?.length > 0 ? (
                aiRisk.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))
              ) : (
                <li>Maintain regular sleep, routine and mood tracking.</li>
              )}
            </ul>
          </div>
        </section>

        <section className="pro-main-grid">
          <div className="pro-panel recent-ai-widget">
  <div className="widget-header">
    <div>
      <h2>Recent AI Analysis</h2>
      <p className="panel-subtitle">
        Latest voice, video and text-based analysis results.
      </p>
    </div>

    <Link to="/analysis-history">
      <button className="small-outline-btn">
        View All
      </button>
    </Link>
  </div>

  <div className="ai-timeline">
    {analysisHistory.length > 0 ? (
      analysisHistory.map((item) => (
        <div className="ai-timeline-item" key={item.id}>
          <div className="timeline-icon">
            {item.type === "Voice"
              ? "🎤"
              : item.type === "Video"
              ? "🎥"
              : "💬"}
          </div>

          <div className="timeline-content">
            <div className="timeline-top">
              <h4>{item.type} Analysis</h4>

              <span className={getRiskClass(item.risk)}>
                {item.risk}
              </span>
            </div>

            <p>
              Detected Mood:
              <b> {item.mood}</b>
            </p>

            <small>
              {item.date || "Recently analyzed"}
            </small>
          </div>
        </div>
      ))
    ) : (
      <div className="empty-activity">
        <h3>No recent AI analysis</h3>
        <p>
          Use text, voice or video analysis to see activity here.
        </p>
      </div>
    )}
  </div>
</div>

          <div className="pro-panel">
            <h2>Weekly Recommendations</h2>

            <ul>
              {riskData?.recommendations?.length > 0 ? (
                riskData.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))
              ) : (
                <li>Keep tracking daily mood to get weekly recommendations.</li>
              )}
            </ul>
          </div>
        </section>

        <section className="pro-panel">
          <h2>Daily Log History</h2>

          <table className="history-table">
            <thead>
              <tr>
                <th>Mood</th>
                <th>Sleep</th>
                <th>Energy</th>
                <th>Stress</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.mood}</td>
                    <td>{log.sleep_hours}</td>
                    <td>{log.energy_level}</td>
                    <td>{log.stress_level}</td>
                    <td>{log.created_at}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No daily logs available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;