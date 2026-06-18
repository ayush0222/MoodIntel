import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";
import "../styles/Reports.css";

const Reports = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [report, setReport] = useState(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/weekly-risk", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setReport(res.data);
      } catch (error) {
        console.log("REPORT ERROR =", error.response?.data || error);
      }
    };

    fetchReport();
  }, []);

  const getRiskClass = (risk) => {
    if (!risk) return "report-neutral";
    if (risk.includes("High")) return "report-high";
    if (risk.includes("Moderate")) return "report-moderate";
    return "report-low";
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
          <span className="page-badge">📊 Weekly Report</span>

          <h1>Weekly Mental Health Report</h1>

          <p>
            Review your weekly mood, sleep, stress and AI-based mental health
            risk summary.
          </p>
        </div>

        {!report ? (
          <div className="page-card">
            <p>Loading report...</p>
          </div>
        ) : (
          <>
            <div className={`report-risk-card ${getRiskClass(report.risk_level)}`}>
              <span>Current Weekly Risk Level</span>
              <h1>{report.risk_level}</h1>
              <p>
                Risk score: <b>{report.risk_score}</b>
              </p>
            </div>

            <div className="report-stats-grid">
              <div className="report-stat-card">
                <span>Risk Score</span>
                <h2>{report.risk_score}</h2>
              </div>

              <div className="report-stat-card">
                <span>Average Mood</span>
                <h2>{report.average_mood}</h2>
              </div>

              <div className="report-stat-card">
                <span>Average Sleep</span>
                <h2>{report.average_sleep}</h2>
              </div>

              <div className="report-stat-card">
                <span>Average Stress</span>
                <h2>{report.average_stress}</h2>
              </div>
            </div>

            <div className="page-card recommendation-card">
              <h2>Recommendations</h2>

              <ul>
                {report.recommendations?.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;