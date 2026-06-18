import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/Page.css";
import "../styles/BipolarCareHistory.css";

const BipolarCareHistory = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/bipolar-care-history", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setRecords(res.data);
      } catch (error) {
        alert("Care history failed");
      }
    };

    fetchHistory();
  }, []);

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">📜 Care History</span>

          <h1>Bipolar Care Plan History</h1>

          <p>
            View your saved personalized bipolar care plans and progress history.
          </p>
        </div>

        <div className="care-history-list">
          {records.length === 0 ? (
            <div className="page-card">
              <p>No saved care plans found.</p>
            </div>
          ) : (
            records.map((item) => (
              <div className="care-history-card" key={item.id}>
                <div className="history-top">
                  <div>
                    <h2>{item.risk_level}</h2>
                    <p>Risk Score: {item.risk_score}</p>
                  </div>

                  <span>{item.created_at}</span>
                </div>

                <h3>Detected Patterns</h3>
                <div className="history-tags">
                  {item.detected_patterns?.map((pattern, index) => (
                    <span key={index}>{pattern}</span>
                  ))}
                </div>

                <h3>Care Strategy</h3>
                <ul>
                  {item.care_strategy?.slice(0, 5).map((task, index) => (
                    <li key={index}>{task}</li>
                  ))}
                </ul>

                <p className="history-note">{item.doctor_suggestion}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BipolarCareHistory;