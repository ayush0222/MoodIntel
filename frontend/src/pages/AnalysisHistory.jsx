import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import "../styles/AnalysisHistory.css";
import "../styles/Page.css";
import Sidebar from "../components/Sidebar";

const AnalysisHistory = () => {
  const [history, setHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/analysis-history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setHistory(res.data);
      } catch (error) {
        console.log("HISTORY ERROR =", error.response?.data || error);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div>
      <Navbar />

      <div className="dashboard-page">
        <div className="dashboard-hero">
          <div>
            <h1>AI Analysis History</h1>
            <p>View your previous voice and video analysis results.</p>
          </div>

          <Link to="/dashboard">
            <button className="danger-btn">Back to Dashboard</button>
          </Link>
        </div>

        <div className="dashboard-panel">
          <table className="history-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Mood / Emotion</th>
                <th>Risk</th>
                <th>Transcript</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {history.length > 0 ? (
                history.map((item) => (
                  <tr key={item.id}>
                    <td>{item.type}</td>
                    <td>{item.mood}</td>
                    <td>{item.risk}</td>
                    <td>{item.transcript || "N/A"}</td>
                    <td>{item.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No analysis history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalysisHistory;