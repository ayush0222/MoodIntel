import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";
import "../styles/BipolarRiskReport.css";

const BipolarRiskReport = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [report, setReport] = useState(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/bipolar-risk-summary", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setReport(res.data);
      } catch (error) {
        alert(error.response?.data?.message || "Bipolar report failed");
      }
    };

    fetchReport();
  }, []);

  const riskClass = (risk) => {
    if (!risk) return "risk-low";
    if (risk.includes("High")) return "risk-high";
    if (risk.includes("Moderate")) return "risk-moderate";
    return "risk-low";
  };

  const ResultCard = ({ title, data }) => (
    <div className={`bipolar-result-card ${riskClass(data?.risk_level)}`}>
      <h2>{title}</h2>

      <div className="risk-pill">
        {data?.risk_level}
      </div>

      <h3>Risk Score: {data?.risk_score}</h3>

      <p>{data?.summary}</p>

      <ul>
        {data?.reasons?.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>

      <div className="stats-grid">
        <div>
          <span>Logs</span>
          <b>{data?.stats?.total_logs}</b>
        </div>

        <div>
          <span>Low Sleep</span>
          <b>{data?.stats?.low_sleep_days}</b>
        </div>

        <div>
          <span>High Energy</span>
          <b>{data?.stats?.high_energy_days}</b>
        </div>

        <div>
          <span>Mood Changes</span>
          <b>{data?.stats?.mood_changes}</b>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">🧠 Bipolar Early Detection</span>

          <h1>Bipolar Risk Pattern Report</h1>

          <p>
            This report analyzes daily mood, sleep, stress, energy, voice/video
            history and mood fluctuation patterns for early bipolar risk awareness.
          </p>
        </div>

        {!report ? (
          <div className="page-card">
            <p>Loading bipolar risk report...</p>
          </div>
        ) : (
          <>
            <div className={`overall-risk-card ${riskClass(report.overall_risk)}`}>
              <span>Overall Bipolar Pattern Risk</span>
              <h1>{report.overall_risk}</h1>
              <p>
                Based on daily, 15-day and 30-day behavioral pattern analysis.
              </p>
            </div>

            <div className="bipolar-report-grid">
              <ResultCard
                title="Daily Mood Risk"
                data={report.daily_result}
              />

              <ResultCard
                title="15-Day Pattern Risk"
                data={report.fifteen_day_result}
              />

              <ResultCard
                title="30-Day Bipolar Risk"
                data={report.thirty_day_result}
              />
            </div>

            <div className="page-card symptoms-card">
              <h2>Possible Pattern Symptoms</h2>

              <ul>
                {report.possible_symptoms?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bipolar-note-card">
              <p>{report.note}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BipolarRiskReport;